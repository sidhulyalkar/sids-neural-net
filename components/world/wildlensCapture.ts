import * as THREE from 'three/src/Three.Core.js';
import type { WebGLRenderer } from 'three/src/renderers/WebGLRenderer.js';
import { clampZoom, observedAnimalIds, WILDLENS_LIMITS, type CaptureObservation, type CaptureResult, type WildLensPort, type WorldAnimal } from '@/lib/world/wildlens/contracts';
import type { RegionId } from '@/lib/world/model';

export interface CaptureTarget extends CaptureObservation {
  mesh: THREE.InstancedMesh;
  index: number;
}

const MAX_TARGETS = 64;
const MAX_OCCLUDERS = 2048;
const MAX_EDGE = 1280;
const MIN_NDC_RADIUS = .018;
function effectivelyVisible(object: THREE.Object3D) {
  for (let node: THREE.Object3D | null = object; node; node = node.parent) {
    if (!node.visible) return false;
  }
  return true;
}
function materialVisible(mesh: THREE.Mesh) {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  return materials.some(m => m.visible && m.opacity > 0);
}

/** Conservative center-hit qualification. An inconclusive or blocked target earns no credit.
 * All work is shutter-only; no per-frame scene traversal or raycasting.
 */
export function visibleCaptureObservations(scene: THREE.Scene, camera: THREE.PerspectiveCamera, targets: readonly CaptureTarget[]): CaptureObservation[] {
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const occluders: THREE.Mesh[] = [];
  scene.traverseVisible(object => {
    if (occluders.length <= MAX_OCCLUDERS && object instanceof THREE.Mesh &&
        object.layers.test(camera.layers) && materialVisible(object)) occluders.push(object);
  });
  if (occluders.length > MAX_OCCLUDERS || targets.length > MAX_TARGETS) return [];
  const ray = new THREE.Raycaster();
  ray.layers.mask = camera.layers.mask;
  ray.near = camera.near;
  ray.far = camera.far;
  const instance = new THREE.Matrix4(), world = new THREE.Matrix4();
  const center = new THREE.Vector3(), ndc = new THREE.Vector3(), cameraPosition = new THREE.Vector3();
  camera.getWorldPosition(cameraPosition);
  const observations: CaptureObservation[] = [];
  for (const target of targets) {
    const { mesh, index } = target;
    if (!effectivelyVisible(mesh) || !mesh.layers.test(camera.layers) || !materialVisible(mesh) ||
        index < 0 || index >= mesh.count || !Number.isInteger(index)) continue;
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    const sphere = mesh.geometry.boundingSphere;
    if (!sphere) continue;
    mesh.getMatrixAt(index, instance);
    world.multiplyMatrices(mesh.matrixWorld, instance);
    center.copy(sphere.center).applyMatrix4(world);
    ndc.copy(center).project(camera);
    if (![ndc.x, ndc.y, ndc.z].every(Number.isFinite) || Math.abs(ndc.x) > .92 || Math.abs(ndc.y) > .92 || ndc.z < -1 || ndc.z > 1) continue;
    const distance = center.distanceTo(cameraPosition);
    const radius = sphere.radius * world.getMaxScaleOnAxis();
    if (distance <= radius || radius * camera.projectionMatrix.elements[5] / distance < MIN_NDC_RADIUS) continue;
    ray.setFromCamera(new THREE.Vector2(ndc.x, ndc.y), camera);
    const hit = ray.intersectObjects(occluders, false)[0];
    if (hit?.object === mesh && hit.instanceId === index) {
      observations.push({ animalId: target.animalId, instanceId: target.instanceId });
    }
  }
  return observations;
}

interface CaptureOptions {
  renderer: WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  targets: readonly CaptureTarget[];
  catalog: readonly WorldAnimal[];
  eligible: () => boolean;
  region: () => RegionId;
}
export type CaptureController = WildLensPort & { invalidate(): void; dispose(): void };
export function createWildLensCapture(options: CaptureOptions): CaptureController {
  const { renderer, scene, camera } = options;
  let active = false, busy = false, destroyed = false, epoch = 0, previousZoom = camera.zoom;
  const contextLost = () => renderer.getContext().isContextLost();
  const usable = () => !destroyed && !contextLost() && options.eligible();
  function restore(redraw: boolean) {
    epoch++;
    if (!active) return;
    active = false;
    camera.zoom = previousZoom;
    camera.updateProjectionMatrix();
    if (redraw && !destroyed && !contextLost()) renderer.render(scene, camera);
  }
  return {
    enter() {
      if (active || !usable()) return;
      previousZoom = camera.zoom;
      active = true;
      epoch++;
    },
    setZoom(zoom) {
      if (!active || busy || !usable()) return;
      camera.zoom = previousZoom * clampZoom(zoom);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    async capture(signal): Promise<CaptureResult> {
      if (signal.aborted) return { ok: false, code: 'cancelled' };
      if (busy) return { ok: false, code: 'busy' };
      if (destroyed || contextLost()) return { ok: false, code: 'context-lost' };
      if (!active || !usable()) return { ok: false, code: 'unavailable' };
      busy = true;
      const generation = epoch;
      let copy: HTMLCanvasElement | undefined;
      try {
        const regionId = options.region();
        const capturedAt = Date.now();
        const animalIds = observedAnimalIds(visibleCaptureObservations(scene, camera, options.targets), options.catalog);
        // Render and copy synchronously in the same task, before the non-preserved
        // default framebuffer can be discarded by the browser compositor.
        renderer.render(scene, camera);
        const source = renderer.domElement;
        if (!source.width || !source.height || contextLost()) return { ok: false, code: 'context-lost' };
        const scale = Math.min(1, MAX_EDGE / Math.max(source.width, source.height));
        copy = document.createElement('canvas');
        copy.width = Math.max(1, Math.round(source.width * scale));
        copy.height = Math.max(1, Math.round(source.height * scale));
        const ctx = copy.getContext('2d', { alpha: false });
        if (!ctx) return { ok: false, code: 'encoding-failed' };
        ctx.drawImage(source, 0, 0, copy.width, copy.height);
        const image = await new Promise<Blob | null>(resolve => copy!.toBlob(resolve, 'image/jpeg', .82));
        if (destroyed || contextLost()) return { ok: false, code: 'context-lost' };
        if (signal.aborted || epoch !== generation || !active || !usable()) return { ok: false, code: 'cancelled' };
        if (!image?.size || image.type !== 'image/jpeg') return { ok: false, code: 'encoding-failed' };
        if (image.size > WILDLENS_LIMITS.maxImageBytes) return { ok: false, code: 'image-too-large' };
        return { ok: true, capture: { id: crypto.randomUUID(), capturedAt, regionId, animalIds, image } };
      } catch {
        if (destroyed || contextLost()) return { ok: false, code: 'context-lost' };
        if (signal.aborted || epoch !== generation) return { ok: false, code: 'cancelled' };
        return { ok: false, code: 'encoding-failed' };
      } finally {
        if (copy) { copy.width = 0; copy.height = 0; }
        busy = false;
      }
    },
    exit() { restore(true); },
    invalidate() { restore(false); },
    dispose() { restore(false); destroyed = true; },
  };
}
