import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/src/Three.Core.js';
import { createFieldEncounters, fieldPoint } from '../components/world/fieldEncounters';
import { framedAnimalIds } from '../components/world/wildlensCapture';
import { FIELD_SITES, fieldId } from '../lib/world/wildlens/fieldRoster';
import { fieldDeck, fieldSites, FIELD_WINDOW, closestFieldSite } from '../lib/world/wildlens/fieldSchedule';
import { WILDLENS_CAPTURE_CATALOG as catalog } from '../lib/world/wildlens/captureRoster';
import { isWater, nearestRegion, SEA_SURFACE, maxDiveDepth, terrainHeight } from '../lib/world/model';

test('field visitors from multiple legal camera angles in a controlled scene', () => {
  const scene = new T.Scene(),
    visitors = createFieldEncounters(scene);
  const camera = new T.PerspectiveCamera(47, 1, 0.15, 360);
  const blocker = new T.Mesh(new T.PlaneGeometry(100, 100), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  blocker.visible = false;
  scene.add(blocker);
  const misses: string[] = [];
  const seen = new Set<string>();
  let views = 0;
  try {
    for (const site of fieldSites) {
      const [region, x, z] = FIELD_SITES[site],
        dive = isWater({ x, z });
      for (const animal of fieldDeck(site, 0x51d)) {
        visitors.update({ x, z }, 0, true, dive, false, false);
        if (!seen.has(animal.id)) {
          const p = fieldPoint(animal);
          const id = fieldId(animal);
          let angles = 0;
          for (let k = 0; k < 12; k++) {
            const angle = (k * Math.PI) / 6,
              d = Math.max(3, animal.span * 1.55);
            const player = { x: p.x + d * Math.sin(angle), z: p.z + d * Math.cos(angle) };
            if (
              isWater(player) !== dive ||
              nearestRegion(player) !== region ||
              closestFieldSite(player, dive) !== site
            )
              continue;
            if (dive && maxDiveDepth(player) < 0.52) continue;
            visitors.update(player, 0.34, true, dive, true, false);
            const targets = visitors.captureTargets;
            assert.equal(targets[0].animalId, id);
            const mesh = targets[0].mesh;
            mesh.updateMatrixWorld();
            const center = mesh.geometry.boundingSphere!.center.clone().applyMatrix4(mesh.matrixWorld);
            const y = dive
              ? SEA_SURFACE - Math.min(maxDiveDepth(player), Math.max(0.52, SEA_SURFACE - center.y - 1)) + 0.25
              : terrainHeight(player.x, player.z) + 1.55;
            camera.position.set(player.x, y, player.z);
            if (Math.abs(Math.atan2(center.y - y, Math.hypot(center.x - player.x, center.z - player.z))) > 1.35)
              continue;
            angles++;
            for (const [aspect, zoom] of [
              [1.3, 1],
              [0.56, animal.span < 1 ? 4 : 1],
            ]) {
              camera.aspect = aspect;
              camera.zoom = zoom;
              camera.updateProjectionMatrix();
              camera.lookAt(center);
              const frame = { scene, camera, targets, catalog };
              views++;
              if (framedAnimalIds(frame, region).join() !== id) misses.push(animal.id + '/' + k + '/' + aspect);
              if (angles === 1) {
                blocker.position.copy(camera.position).lerp(center, 0.25);
                blocker.quaternion.copy(camera.quaternion);
                blocker.visible = true;
                assert.deepEqual(framedAnimalIds(frame, region), [], animal.id + ' through wall');
                blocker.visible = false;
              }
              camera.rotateY(Math.PI);
              assert.deepEqual(framedAnimalIds(frame, region), []);
            }
          }
          assert.ok(angles >= 2, animal.id + ' angles ' + angles);
          seen.add(animal.id);
        }
        visitors.update({ x, z }, FIELD_WINDOW, true, dive, false, false);
      }
    }
    console.log({ views, misses: misses.length, animals: [...new Set(misses.map((m) => m.split('/')[0]))] });
    assert.equal(seen.size, 68);
    assert.deepEqual(misses, []);
  } finally {
    visitors.dispose();
    blocker.geometry.dispose();
    blocker.material.dispose();
  }
});
