import * as T from 'three/src/Three.Core.js';
import { SEA_SURFACE, seaFloorHeight, terrainHeight, type Point } from '@/lib/world/model';
import { fieldId, FIELD_SITES, type FieldSite, type FieldAnimal } from '@/lib/world/wildlens/fieldRoster';
import {
  fieldDeck,
  fieldSites,
  closestFieldSite,
  FIELD_REST,
  FIELD_WINDOW,
} from '@/lib/world/wildlens/fieldSchedule';
import { fieldGeometry } from './fieldModels';
import type { CaptureTarget } from './wildlensVisibility';

const sitePoints = new Map(
  fieldSites.map((site) => {
    const [, x, z] = FIELD_SITES[site];
    return [site, { x, z }] as const;
  }),
);

// The pool disc is centred at (-20, -27), radius 3.7. Keep the
// tiny amphibians on the exposed lip, within the existing falls clock.
const poolLip = { x: -18.5, z: -23.5 } as const;
export function fieldPoint(a: FieldAnimal) {
  if (a.site === 'falls' && (a.family === 'newt' || a.family === 'frog' || a.family === 'turtle'))
    return poolLip;
  return sitePoints.get(a.site)!;
}

export function fieldHeight(a: FieldAnimal) {
  const { x, z } = fieldPoint(a);
  if (a.family === 'whale') return SEA_SURFACE - 4;
  if (a.family === 'sail') return SEA_SURFACE - a.span * 0.08;
  if (a.site === 'canyon' || a.site === 'reef' || a.site === 'tide')
    return seaFloorHeight(x, z) + (a.family === 'ray' || a.family === 'turtle' ? 0.65 : 0);
  return terrainHeight(x, z);
}

/** One active visitor, one draw, one exact capture identity. Each site advances
 * only while explored. Hold the current visitor while composing a photograph. */
export function createFieldEncounters(scene: T.Scene, seed = 0x51d) {
  const decks = new Map(fieldSites.map((site) => [site, fieldDeck(site, seed)]));
  const clocks = new Map<FieldSite, number>();
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 });
  const mesh = new T.Mesh(new T.BufferGeometry(), material);
  mesh.name = 'field-visitor';
  mesh.visible = false;
  scene.add(mesh);
  const captureTargets: CaptureTarget[] = [];
  let current: FieldAnimal | undefined,
    coarse = false,
    motion = 0;
  function hide() {
    mesh.visible = false;
    captureTargets.length = 0;
  }
  return {
    captureTargets,
    update(
      player: Point,
      dt: number,
      enabled: boolean,
      diving: boolean,
      composing: boolean,
      reduced: boolean,
    ) {
      const site = enabled ? closestFieldSite(player, diving) : null;
      if (!site) {
        hide();
        return;
      }
      const deck = decks.get(site)!;
      const held = composing && mesh.visible && current?.site === site;
      const time = (clocks.get(site) ?? 0) + (held ? 0 : Math.max(0, dt));
      clocks.set(site, time);
      const slot = Math.floor(time / FIELD_WINDOW),
        age = time % FIELD_WINDOW;

      const animal = deck[slot % deck.length];
      if (age >= FIELD_WINDOW - FIELD_REST - (animal.rarity === 2 ? 6 : 0)) {
        hide();
        return;
      }
      const { x, z } = fieldPoint(animal);
      const distance = Math.hypot(x - player.x, z - player.z);
      const low = !composing && distance > Math.max(6, animal.span * 3) + (coarse ? 0 : 1);
      const changed = current !== animal;
      if (changed) motion = 0;
      if (changed || low !== coarse) {
        mesh.geometry.dispose();
        mesh.geometry = fieldGeometry(animal, low);
        mesh.updateMorphTargets();
        current = animal;
        coarse = low;
        mesh.position.set(x, fieldHeight(animal), z);
        mesh.rotation.set(0, 0, 0);
        // Sample once at installation. Tilt the support plane before yaw,
        // keeping feet and bottom dwellers in contact across the footprint.
        if (
          !['butterfly', 'whale', 'ray', 'sail'].includes(animal.family) &&
          animal.id !== 'green-sea-turtle'
        ) {
          const height = diving ? seaFloorHeight : terrainHeight;
          const d = animal.span * 0.3;
          const normal = new T.Vector3(
            height(x - d, z) - height(x + d, z),
            2 * d,
            height(x, z - d) - height(x, z + d),
          ).normalize();
          mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), normal);
        }
        mesh.rotateY(site === 'grove' ? 1.65 : 0.34);
      }
      if (!mesh.visible || changed) {
        captureTargets[0] = { mesh, sampleSurface: true, animalId: fieldId(animal), instanceId: site + '-' + animal.id };
        mesh.visible = true;
      }
      const flight = animal.family === 'butterfly',
        swim = animal.family === 'whale' || animal.family === 'ray' || animal.id === 'green-sea-turtle';
      const still = ['anemone', 'urchin', 'mussel', 'chiton', 'star'].includes(animal.family);
      if (!reduced) motion += Math.max(0, dt);
      const t = motion;
      const frequency = flight ? 20 : swim ? 2.6 : 1.08;
      mesh.morphTargetInfluences![0] = reduced ? 0 : 0.5 + 0.5 * Math.sin(t * frequency);
      // Slow hovering and broad turns for open water. Ground animals rest on
      // the same support and breathe instead of sliding rigidly across slopes.
      if (swim || flight) {
        const radius = flight ? 0.46 : animal.span * 0.37;
        mesh.position.set(
          x + radius * Math.sin(t * 0.48),
          fieldHeight(animal) + (flight ? 0.88 : 0.02) + Math.sin(t * (flight ? 4 : 1.4)) * 0.085,
          z + radius * 0.6 * Math.cos(t * 0.48),
        );
        mesh.rotation.y = t * 0.48;
        mesh.rotation.z = 0.09 * Math.sin(t * 1.6);
      }
      mesh.scale.setScalar(1);
      if (!still) mesh.scale.y *= 1 + 0.014 * Math.sin(t * (flight ? 17 : 2.4));
    },
    dispose() {
      hide();
      scene.remove(mesh);
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
