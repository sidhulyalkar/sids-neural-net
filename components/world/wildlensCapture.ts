import * as THREE from 'three/src/Three.Core.js';
import type { WebGLRenderer } from 'three/src/renderers/WebGLRenderer.js';
import { clampZoom, observedAnimalIds, WILDLENS_LIMITS, type CaptureResult, type WildLensPort, type WorldAnimal } from '@/lib/world/wildlens/contracts';
import type { RegionId } from '@/lib/world/model';

import { visibleCaptureObservations, type CaptureTarget } from './wildlensVisibility';
export { visibleCaptureObservations, type CaptureTarget } from './wildlensVisibility';
const MAX_EDGE = 1280;

interface CaptureOptions {
  renderer: WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  targets: readonly CaptureTarget[];
  catalog: readonly WorldAnimal[];
  eligible: () => boolean;
  region: () => RegionId;
}
/** Use the same region snapshot as the saved photograph. Distant wildlife
 * across a valley can pass the projection test even at 1x. Filter before
 * ranking, keeping the entire scene available for occlusion. */
export function framedAnimalIds(
  { scene, camera, targets, catalog }: Pick<CaptureOptions, 'scene' | 'camera' | 'targets' | 'catalog'>,
  regionId: RegionId,
) {
  const local = catalog.filter(animal => animal.regionIds.includes(regionId));
  const ids = new Set(local.map(animal => animal.id));
  const candidates = targets.filter(target => ids.has(target.animalId));
  if (!candidates.length) return [];
  return observedAnimalIds(visibleCaptureObservations(scene, camera, candidates), local);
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
      if (destroyed || contextLost()) return { ok: false, code: 'context-lost' } as const;
      if (!usable()) return { ok: false, code: 'unavailable' } as const;
      if (active) return { ok: true } as const;
      previousZoom = camera.zoom;
      active = true;
      epoch++;
      return { ok: true } as const;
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
        const animalIds = framedAnimalIds(options, regionId);
        // Render and copy synchronously in the same task, before the non-preserved
        // default framebuffer can be discarded by the browser compositor.
        renderer.render(scene, camera);
        const source = renderer.domElement;
        if (contextLost()) return { ok: false, code: 'context-lost' };
        // A transient zero-size canvas during rotation can recover without reloading WebGL.
        if (!source.width || !source.height) return { ok: false, code: 'encoding-failed' };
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
