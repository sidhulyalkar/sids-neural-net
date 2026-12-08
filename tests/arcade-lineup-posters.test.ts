import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import test from 'node:test';
import { CAVERN_LINEUP_POSTERS, cavernLineupPosterSrc } from '../lib/world/arcadeLineupPosters';
import { LINEUP_WALL, lineupPosterSlots, lineupPosterYear } from '../lib/world/arcadeLineupWall';
import { arcadeCaveFloorHeight, arcadeInside } from '../lib/world/model';
import { lineups } from '../src/data/lineups';

test('cavern posters stay in sync with /lineups', () => {
  const live = lineups();
  assert.equal(CAVERN_LINEUP_POSTERS.length, live.length);
  live.forEach((l, i) => {
    const p = CAVERN_LINEUP_POSTERS[i];
    assert.equal(p.year, l.year);
    assert.equal(p.name, l.theme.name, `${l.year}: run npx tsx scripts/build-cavern-lineup-posters.ts`);
    assert.deepEqual([...p.headliners], l.tiers[0].artists.map((a) => a.name));
    assert.equal(p.mix, l.mix?.id ?? null);
  });
});

test('every poster has a rendered still, full and mobile', () => {
  for (const p of CAVERN_LINEUP_POSTERS)
    for (const mobile of [false, true]) {
      const file = 'public' + cavernLineupPosterSrc(p.year, mobile);
      assert.ok(existsSync(file), file);
      assert.ok(statSync(file).size > 8_000, `${file} looks empty`);
    }
});

test('posters hang inside the cavern, in order, without overlapping murals or the game niche', () => {
  const slots = lineupPosterSlots();
  assert.equal(slots.length, CAVERN_LINEUP_POSTERS.length);
  assert.equal(new Set(slots.map((s) => s.id)).size, slots.length);
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    assert.equal(lineupPosterYear(s.id), s.year);
    assert.ok(arcadeInside(s.view), `${s.year} reading spot is inside the cave`);
    assert.ok(s.centre.z > -81.96 && s.centre.z < -68.62 - LINEUP_WALL.width / 2, `${s.year} z ${s.centre.z}`);
    const floor = arcadeCaveFloorHeight({ x: 16, z: s.centre.z });
    assert.ok(s.centre.y + LINEUP_WALL.height / 2 < floor + 1.75, `${s.year} stays under the mural band`);
    assert.ok(s.centre.y - LINEUP_WALL.height / 2 > floor + 0.2, `${s.year} clears the floor`);
    assert.ok(s.normal.x > 0.5, `${s.year} faces into the cave`);
    if (i) {
      const p = slots[i - 1];
      assert.ok(s.centre.z > p.centre.z, 'chronological from the entrance inward');
      assert.ok(Math.hypot(s.centre.x - p.centre.x, s.centre.z - p.centre.z) > LINEUP_WALL.width, `${p.year}/${s.year} overlap`);
    }
  }
  assert.equal(lineupPosterYear('game:1'), null);
});
