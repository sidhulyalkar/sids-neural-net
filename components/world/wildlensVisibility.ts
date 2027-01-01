import * as THREE from 'three/src/Three.Core.js';
import type { CaptureObservation } from '@/lib/world/wildlens/contracts';

export interface CapturePart {
  mesh: THREE.Mesh;
  /** Required for an instanced part; omit for ordinary or skinned meshes. */
  index?: number;
}
export interface CaptureTarget extends CaptureObservation, CapturePart {
  /** Single rotating mesh with a potentially hollow silhouette. */
  sampleSurface?: boolean;
  /** Additional anatomical parts of the same individual. */
  parts?: readonly CapturePart[];
}
interface BoundPart extends CapturePart { world: THREE.Matrix4; sphere: THREE.Sphere }
const MAX_CANDIDATES = 64, MAX_RAY_PARTS = 512;
function materialVisible(mesh: THREE.Mesh) {
  return (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).some(m => m.visible && m.opacity > 0);
}
// Only the active visitor opts in. Defer all triangle work until the cheap
// centre test fails. Morph-aware face centres are aiming hints, never evidence.
function* sightLines(parts: BoundPart[], surface: boolean, camera: THREE.PerspectiveCamera) {
  for (const part of parts.slice(0, 5)) yield { part, point: part.sphere.center, fallback: false };
  if (!surface || parts.length !== 1 || parts[0].index !== undefined) return;
  const part = parts[0], { mesh } = part, { index, attributes } = mesh.geometry;
  const triangles = Math.floor((index?.count ?? attributes.position?.count ?? 0) / 3);
  const vertex = new THREE.Vector3(), point = new THREE.Vector3();
  const used: THREE.Vector3[] = [];
  for (let i = 0; i < Math.min(24, triangles) && used.length < 6; i++) {
    const start = 3 * Math.floor(triangles * ((0.25 + i * 0.61803398875) % 1));
    point.set(0, 0, 0);
    for (let j = start; j < start + 3; j++) {
      mesh.getVertexPosition(index ? index.getX(j) : j, vertex);
      point.add(vertex);
    }
    point.multiplyScalar(1 / 3).applyMatrix4(part.world);
    const view = point.clone().project(camera);
    if (![view.x, view.y, view.z].every(Number.isFinite) ||
        Math.max(Math.abs(view.x), Math.abs(view.y)) > .96 || Math.abs(view.z) > 1 ||
        used.some(p => Math.hypot(p.x - view.x, p.y - view.y) < .008)) continue;
    used.push(view);
    yield { part, point, fallback: true };
  }
}
/** Shutter-only broad phase, ranked targets and bounded per-ray occlusion.
 * A dense scene never disables all discoveries. An over-budget ray is inconclusive.
 * No persistent cache, per-frame traversal or scene mutations. */
export function visibleCaptureObservations(scene: THREE.Scene, camera: THREE.PerspectiveCamera, targets: readonly CaptureTarget[]): CaptureObservation[] {
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  const bounds: BoundPart[] = [];
  const byMesh = new Map<THREE.Mesh, Map<number | undefined, BoundPart>>();
  const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  scene.traverseVisible(object => {
    if (!(object instanceof THREE.Mesh) || !object.layers.test(camera.layers) || !materialVisible(object)) return;
    if (object instanceof THREE.SkinnedMesh) object.computeBoundingSphere();
    if (!object.geometry.boundingSphere) object.geometry.computeBoundingSphere();
    const localSphere = object instanceof THREE.SkinnedMesh ? object.boundingSphere : object.geometry.boundingSphere;
    if (!localSphere) return;
    const entries = new Map<number | undefined, BoundPart>();
    const instances = object instanceof THREE.InstancedMesh ? object.count : 1;
    for (let i = 0; i < instances; i++) {
      const world = new THREE.Matrix4();
      if (object instanceof THREE.InstancedMesh) { object.getMatrixAt(i, world); world.premultiply(object.matrixWorld); }
      else world.copy(object.matrixWorld);
      const sphere = localSphere.clone().applyMatrix4(world);
      if (!frustum.intersectsSphere(sphere)) continue;
      const index = object instanceof THREE.InstancedMesh ? i : undefined;
      const part = { mesh: object, index, world, sphere };
      bounds.push(part); entries.set(index, part);
    }
    byMesh.set(object, entries);
  });
  const position = camera.getWorldPosition(new THREE.Vector3());
  const candidates = targets.flatMap(target => {
    const parts = [target, ...(target.parts ?? [])].flatMap(p => {
      const bound = byMesh.get(p.mesh)?.get(p.index); return bound ? [bound] : [];
    });
    if (!parts.length) return [];
    const sphere = parts[0].sphere.clone();
    for (const p of parts.slice(1)) sphere.union(p.sphere);
    const ndc = sphere.center.clone().project(camera), distance = sphere.center.distanceTo(position);
    const size = sphere.radius * camera.projectionMatrix.elements[5] / distance;
    if (![ndc.x,ndc.y,ndc.z,size].every(Number.isFinite) || Math.abs(ndc.x) > .92 || Math.abs(ndc.y) > .92 || ndc.z < -1 || ndc.z > 1 || distance <= sphere.radius || size < .018) return [];
    return [{target, parts, score:size / (1 + ndc.x*ndc.x + ndc.y*ndc.y)}];
  }).sort((a,b) => b.score-a.score || a.target.instanceId.localeCompare(b.target.instanceId)).slice(0, MAX_CANDIDATES);
  if (!bounds.length) return [];
  const ray = new THREE.Raycaster(); ray.layers.mask = camera.layers.mask;
  const forward = camera.getWorldDirection(new THREE.Vector3());
  // Borrow resources. Raycast a single instance, not every member of its batch.
  const proxy = new THREE.Mesh(bounds[0].mesh.geometry, bounds[0].mesh.material); proxy.matrixAutoUpdate = false;
  const observations: CaptureObservation[] = [];
  for (const candidate of candidates) {
    let confirmed = 0;
    for (const { part: sample, point, fallback } of sightLines(candidate.parts, !!candidate.target.sampleSurface, camera)) {
      const ndc = point.clone().project(camera);
      if (Math.abs(ndc.x)>1 || Math.abs(ndc.y)>1 || ndc.z < -1 || ndc.z > 1) continue;
      ray.setFromCamera(new THREE.Vector2(ndc.x, ndc.y), camera);
      // Camera planes measure forward depth. Raycaster clips along the ray.
      const cosine = ray.ray.direction.dot(forward);
      if (!(cosine > 0)) continue;
      ray.near = camera.near / cosine;
      ray.far = camera.far / cosine;
      const distance = sample.sphere.center.distanceTo(position) + sample.sphere.radius;
      const nearby = bounds.filter(p => ray.ray.intersectsSphere(p.sphere) && p.sphere.center.distanceTo(position)-p.sphere.radius <= distance);
      if (nearby.length > MAX_RAY_PARTS) continue;
      let nearest: BoundPart | undefined, nearestDistance = Infinity;
      for (const part of nearby) {
        const hits: THREE.Intersection[]=[];
        if (!(part.mesh instanceof THREE.InstancedMesh)) part.mesh.raycast(ray,hits);
        else {
          proxy.geometry=part.mesh.geometry; proxy.material=part.mesh.material; proxy.matrixWorld.copy(part.world);
          // Preserve per-instance morph state when the batch uses it.
          proxy.updateMorphTargets();
          if (part.mesh.morphTexture) part.mesh.getMorphAt(part.index!, proxy);
          proxy.raycast(ray,hits);
        }
        for (const hit of hits) {
          const material=Array.isArray(part.mesh.material)?part.mesh.material[hit.face?.materialIndex??0]:part.mesh.material;
          if (!material?.visible || material.opacity <= 0 || hit.distance >= nearestDistance) continue;
          // A depth-only surface can hide wildlife but never identify it.
          if (!material.colorWrite && !material.depthWrite) continue;
          nearestDistance = hit.distance;
          nearest = material.colorWrite ? part : undefined;
        }
      }
      if (nearest && candidate.parts.includes(nearest)) {
        // Require two separated first hits when the centre is inconclusive.
        if (fallback && ++confirmed < 2) continue;
        observations.push({animalId:candidate.target.animalId,instanceId:candidate.target.instanceId}); break;
      }
    }
  }
  return observations;
}
