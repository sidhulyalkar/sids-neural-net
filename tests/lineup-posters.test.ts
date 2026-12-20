import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import test from 'node:test';
import { LINEUP_POSTERS, lineupPosterSrc } from '../lib/world/lineupPosters';
import { LISTENING_POSTER, bunkerById, listeningRoomPosterSlots } from '../lib/world/cliffBunkers';
import { lineups } from '../src/data/lineups';

test('Listening Room posters stay in sync with /lineups', () => {
  const live = lineups();
  assert.equal(LINEUP_POSTERS.length, live.length);
  live.forEach((l, i) => {
    const p = LINEUP_POSTERS[i];
    assert.equal(p.year, l.year);
    assert.equal(p.name, l.theme.name, `${l.year}: run npx tsx scripts/build-lineup-posters.ts`);
    assert.deepEqual([...p.headliners], l.tiers[0].artists.map((a) => a.name));
    assert.equal(p.mix, l.mix?.id ?? null);
  });
});

test('every poster has a rendered still, full and mobile', () => {
  for (const p of LINEUP_POSTERS)
    for (const mobile of [false, true]) {
      const file = 'public' + lineupPosterSrc(p.year, mobile);
      assert.ok(existsSync(file), file);
      assert.ok(statSync(file).size > 8_000, `${file} looks empty`);
    }
});

test('posters hang clockwise round the Listening Room, on the walls, without overlapping', () => {
  const b = bunkerById('listening-room')!;
  const slots = listeningRoomPosterSlots(b);
  const P = LISTENING_POSTER;
  assert.ok(P.width >= 1 && P.height >= 1.3, 'flyers are large-format and readable');
  assert.deepEqual(slots.map((s) => s.id), LINEUP_POSTERS.map((p) => 'lineup-poster:' + p.year));
  for (const s of slots) {
    assert.ok(s.centre.y - P.height / 2 > b.floorY + 0.5 && s.centre.y + P.height / 2 < b.room.roofY - 0.4, `${s.id} height`);
    const onLeft = Math.abs(s.centre.z - b.room.z0) < 0.1, onRight = Math.abs(s.centre.z - b.room.z1) < 0.1;
    const onBack = Math.abs(s.centre.x - b.room.x1) < 0.1;
    assert.ok(onLeft || onRight || onBack, `${s.id} is on a wall`);
    assert.ok(s.centre.x - P.width / 2 > b.room.x0 + 1.2, `${s.id} clears the doorway`);
    assert.ok(s.view.x > b.room.x0 && s.view.x < b.room.x1 && s.view.z > b.room.z0 && s.view.z < b.room.z1, `${s.id} reading spot inside`);
    // Normal points into the room.
    const ix = (b.room.x0 + b.room.x1) / 2 - s.centre.x, iz = b.z - s.centre.z;
    assert.ok(s.normal.x * ix + s.normal.z * iz > 0, `${s.id} faces the room`);
  }
  for (let i = 0; i < slots.length; i++)
    for (let j = i + 1; j < slots.length; j++) {
      const a = slots[i].centre, c = slots[j].centre;
      assert.ok(Math.hypot(a.x - c.x, a.z - c.z) > P.width, `${slots[i].id}/${slots[j].id} overlap`);
    }
});
