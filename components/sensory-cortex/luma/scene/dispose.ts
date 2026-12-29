import type { BufferGeometry, Material, Object3D, Texture } from 'three';

export type DisposableRenderer = {
  dispose: () => void;
};

const disposedRenderers = new WeakSet<object>();

function isTexture(value: unknown): value is Texture {
  return Boolean(value) && typeof value === 'object' && (value as Texture).isTexture === true;
}

/**
 * Dispose geometries, materials, and textures under `root`.
 * Safe to call twice: the second call releases nothing new.
 */
export function disposeSceneResources(root: Object3D): { geometries: number; materials: number; textures: number } {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse((object) => {
    const mesh = object as Object3D & { geometry?: BufferGeometry; material?: Material | Material[] };
    if (mesh.geometry && !mesh.geometry.userData.lumaDisposed) {
      mesh.geometry.userData.lumaDisposed = true;
      geometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const list = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const material of list) {
      if (material.userData.lumaDisposed) continue;
      material.userData.lumaDisposed = true;
      materials.add(material);
      for (const value of Object.values(material)) {
        if (isTexture(value) && !value.userData.lumaDisposed) {
          value.userData.lumaDisposed = true;
          textures.add(value);
          value.dispose();
        }
      }
      material.dispose();
    }
  });
  return { geometries: geometries.size, materials: materials.size, textures: textures.size };
}

/** Safe to call twice. The second call does not touch the renderer again. */
export function disposeRenderer(gl: DisposableRenderer): boolean {
  if (disposedRenderers.has(gl)) return false;
  disposedRenderers.add(gl);
  gl.dispose();
  return true;
}
