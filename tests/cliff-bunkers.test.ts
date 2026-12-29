import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import test from "node:test";
import {
  bunkerDetailVisible, BUNKER_ROOM, CLIFF_BUNKERS, CLIFF_FACE_RANGE, CLIFF_ROCK, cliffRockBlocks, cliffRockSample, rockBlockOffset, CLIFF_FALLS, LOCKER, bunkerMouth, cliffFaceBaseX, cliffLip,
  cliffRockOffset, inBunkerMouth, bunkerAtDoor, bunkerAtMouth, bunkerById, bunkerVinePose, bunkerVineRig,
  createDiscoveryStabilizer, bunkerConstrain, bunkerDoorwayAssembly,
  bunkerHatchNear, bunkerObstacles, bunkerStepWalk, cliffCell, listeningRoomFurniture, listeningRoomPosterSlots,
  lockerRoomLayout,
} from "../lib/world/cliffBunkers";
import {LOCKER_ROOM_TEAMS, LOCKER_SPORTS, SPORTS_ACHIEVEMENTS} from "../lib/world/lockerRoom";
import {
  ARCADE_CAVE, PAPER_CAVE, SEA_SURFACE, coastlineX, isWater, paperCaveHalfWidth, terrainHeight, worldFloorHeight,
} from "../lib/world/model";
import {DOWNSTREAM_PATH} from "../lib/world/hydrology";

test("two bunkers sit in the west-coast cliffs, south of where the creek meets the sea", () => {
  assert.deepEqual(CLIFF_BUNKERS.map((b) => b.id), ["listening-room", "locker-room"]);
  const creekMouthZ = DOWNSTREAM_PATH[DOWNSTREAM_PATH.length - 1].z;
  for (const b of CLIFF_BUNKERS) {
    assert.ok(b.z < creekMouthZ - 40, `${b.id} is down the coast from the creek mouth`);
    // A real cliff: the lip stands well above the sea, the water at its foot is deep.
    assert.ok(b.buttress.top - SEA_SURFACE > 8, `${b.id} cliff height ${b.buttress.top}`);
    assert.ok(worldFloorHeight(b.faceX - .5, b.z) < SEA_SURFACE - 1.5, `${b.id} drops into water`);
    assert.ok(isWater({x: b.faceX - .4, z: b.z}), `${b.id} face meets the sea`);
    assert.ok(!isWater(b.top) && !isWater(b.anchor), `${b.id} anchor is on land`);
    assert.ok(Math.abs(b.top.y - terrainHeight(b.top.x, b.top.z)) < 1e-9);
    // The mouth is a sea cave: dry, a few metres above the water.
    assert.ok(b.floorY - SEA_SURFACE > 2 && b.floorY - SEA_SURFACE < 4);
    assert.ok(Math.abs(b.faceX - cliffFaceBaseX(b.z)) < 1e-9, `${b.id} mouth sits on the rock face`);
  }
  assert.ok(Math.abs(CLIFF_BUNKERS[0].z - CLIFF_BUNKERS[1].z) > 2 * BUNKER_ROOM.halfWidth + 3, "rooms do not touch");
});

test("each room is buried inside the mountain, clear of the other caves", () => {
  for (const b of CLIFF_BUNKERS) {
    const r = b.room;
    for (let x = r.x0 - .25; x <= r.x1 + .25; x += .25)
      for (let z = r.z0 - .25; z <= r.z1 + .25; z += .25)
        assert.ok(terrainHeight(x, z) > r.roofY + 1.5, `${b.id} rock over (${x.toFixed(2)}, ${z.toFixed(2)})`);
    // Tunnel stays under rock too, except at the mouth itself.
    for (let x = b.buttress.x1; x <= b.tunnel.x1; x += .2)
      assert.ok(terrainHeight(x, b.z) > b.tunnel.roofY + 1, `${b.id} tunnel cover at ${x}`);
    assert.ok(b.buttress.top > b.tunnel.roofY + 2, `${b.id} lintel above the mouth`);
    // Paper archive under Fern Falls, and the arcade cavern under the ridge.
    for (let z = r.z0; z <= r.z1; z += .5) {
      if (z > PAPER_CAVE.backZ - 1 && z < PAPER_CAVE.z) assert.ok(r.x1 < PAPER_CAVE.x - paperCaveHalfWidth(z) - 1);
    }
    assert.ok(r.z1 < PAPER_CAVE.backZ - 1 || r.x1 < PAPER_CAVE.x - 5, `${b.id} clear of the paper archive`);
    assert.ok(r.x1 < ARCADE_CAVE.entrance.x - 20, `${b.id} far from the arcade cavern`);
  }
});

test("the vine swing walks to the edge, swings out over the water and lands in the mouth", () => {
  for (const b of CLIFF_BUNKERS) {
    const start = {x: b.top.x + 1.1, z: b.z + .4, y: terrainHeight(b.top.x + 1.1, b.z + .4)};
    const first = bunkerVinePose(b, 0, start);
    assert.ok(Math.hypot(first.point.x - start.x, first.point.z - start.z) < 1e-9 && first.y === start.y);
    let prev = first, minX = Infinity, peakSpeed = 0, peakAt = 0;
    for (let i = 1; i <= 400; i++) {
      const t = i / 400, p = bunkerVinePose(b, t, start);
      const step = Math.hypot(p.point.x - prev.point.x, p.y - prev.y, p.point.z - prev.point.z);
      assert.ok(step < .16, `${b.id} pose jumps ${step.toFixed(3)} at t=${t}`);
      if (t > .24 && t < .80) {
        assert.ok(p.swinging && p.grabbing, "hands on the vine");
        // Leaving the lip the body is still over the cliff top; once it
        // drops below lip height it is clear seaward of the rock face.
        if (t > .38) assert.ok(p.point.x < b.faceX - .2, `${b.id} body stays off the rock at t=${t}`);
        else assert.ok(p.y > b.buttress.top - 1, `${b.id} clears the lip at t=${t}`);
        assert.ok(p.y > SEA_SURFACE + 1.2, "never into the water");
        minX = Math.min(minX, p.point.x);
        if (p.speed > peakSpeed) {peakSpeed = p.speed; peakAt = t;}
      }
      if (t < .93) assert.equal(p.veil, 0);
      prev = p;
    }
    // The arc bows well out over the kelp, and speed peaks through the
    // bottom of the swing, not at the grab or the landing.
    assert.ok(minX < b.faceX - 2.2, `${b.id} swings out over the water (${minX.toFixed(2)})`);
    assert.ok(peakAt > .38 && peakAt < .72, `${b.id} peak speed mid-swing at t=${peakAt}`);
    assert.ok(peakSpeed > bunkerVinePose(b, .26, start).speed * 1.5, "slow grab, fast bottom");
    assert.ok(peakSpeed > bunkerVinePose(b, .78, start).speed * 1.5, "fast bottom, gentle landing");
    const end = bunkerVinePose(b, 1, start);
    assert.equal(end.veil, 1);
    assert.ok(end.point.x > b.faceX && end.point.x < b.tunnel.x1, "ends inside the tunnel");
    assert.equal(end.y, b.floorY);
  }
});

test("the vine tree offers the swing only when you stand beside it, without boundary flicker", () => {
  for (const b of CLIFF_BUNKERS) {
    assert.equal(bunkerHatchNear(b.top)?.id, b.id);
    assert.equal(bunkerHatchNear({x: b.top.x + 1.2, z: b.z})?.id, b.id, "deep-link arrival point");
    assert.equal(bunkerHatchNear({x: b.top.x + 4, z: b.z}), null);
    assert.equal(bunkerHatchNear({x: b.top.x, z: b.z + 6}), null);
    // Hysteresis: just outside the enter radius the prompt does not appear,
    // but once showing it survives out to the wider exit radius.
    const edge = {x: b.top.x + 2.1, z: b.z};
    assert.equal(bunkerHatchNear(edge), null, "outside enter radius");
    assert.equal(bunkerHatchNear(edge, b.id)?.id, b.id, "held by hysteresis");
    assert.equal(bunkerHatchNear({x: b.top.x + 2.6, z: b.z}, b.id), null, "released past exit radius");
    // Same for the doorway exit prompt.
    const doorEdge = {x: b.room.x0 + 1.3, z: b.z};
    assert.equal(bunkerAtDoor(b, doorEdge), false);
    assert.equal(bunkerAtDoor(b, doorEdge, true), true, "exit prompt held by hysteresis");
  }
});

test("the discovery stabilizer absorbs per-frame flicker at a boundary", () => {
  const stable = createDiscoveryStabilizer(130, 420);
  // Raw value alternating every frame never reaches the panel.
  for (let i = 0; i < 40; i++)
    assert.equal(stable.update(i % 2 ? "bunker:locker-room" : null, i * 16), null);
  // A value that persists is shown, then held through brief dropouts.
  assert.equal(stable.update("bunker:locker-room", 700), null);
  assert.equal(stable.update("bunker:locker-room", 760), "bunker:locker-room");
  assert.equal(stable.update(null, 820), "bunker:locker-room", "held through a dropout");
  assert.equal(stable.update("bunker:locker-room", 900), "bunker:locker-room");
  assert.equal(stable.update(null, 1400), null, "released after the hold window");
  // Alternating between two targets keeps the shown one instead of strobing.
  stable.update("team:chelsea", 2000); stable.update("team:chelsea", 2140);
  for (let i = 0; i < 20; i++)
    assert.equal(stable.update(i % 2 ? "team:warriors" : "team:chelsea", 2200 + i * 16), "team:chelsea");
});

test("walking stays inside the room and leaves only through the doorway", () => {
  for (const b of CLIFF_BUNKERS) {
    const obstacles = bunkerObstacles(b.id);
    const r = BUNKER_ROOM.bodyRadius;
    // Walls.
    for (const target of [{x: b.room.x1 + 3, z: b.z}, {x: b.room.x0 + 3, z: b.room.z0 - 3}, {x: b.room.x0 + 3, z: b.room.z1 + 3}]) {
      const p = bunkerConstrain(b, b.entry, target, obstacles);
      assert.ok(p.x <= b.room.x1 - r + 1e-9 && p.z >= b.room.z0 + r - 1e-9 && p.z <= b.room.z1 - r + 1e-9);
    }
    // West wall beside the doorway is solid.
    const blocked = bunkerConstrain(b, {x: b.room.x0 + 1, z: b.room.z0 + .6}, {x: b.room.x0 - 2, z: b.room.z0 + .6});
    assert.ok(blocked.x >= b.room.x0 + r - 1e-9, `${b.id} cannot walk through the west wall`);
    // Through the doorway and down the tunnel to the light.
    let walk = {point: {...b.entry}, heading: {x: 1, z: 0}, speed: 0};
    for (let i = 0; i < 200 && !bunkerAtMouth(b, walk.point); i++) {
      walk = bunkerStepWalk(b, walk, {x: -1, z: 0}, .05, null, obstacles);
      assert.ok(walk.point.z > b.tunnel.z0 && walk.point.z < b.tunnel.z1 || walk.point.x > b.room.x0);
      if (walk.point.x < b.room.x0 + .4) assert.ok(bunkerAtDoor(b, walk.point));
    }
    assert.ok(bunkerAtMouth(b, walk.point), `${b.id} tunnel leads back to the mouth`);
    assert.ok(walk.point.x > b.faceX, "never out of the mouth on foot");
    // Every reading spot is reachable floor: not inside furniture or walls.
    const views = b.id === "listening-room" ? listeningRoomPosterSlots(b).map((s) => s.view)
      : [...lockerRoomLayout(b).lockers, ...lockerRoomLayout(b).banners].map((s) => s.view);
    for (const v of views) {
      const settled = bunkerConstrain(b, v, v, obstacles);
      assert.ok(Math.hypot(settled.x - v.x, settled.z - v.z) < .6, `${b.id} view (${v.x.toFixed(2)},${v.z.toFixed(2)}) reachable`);
    }
    assert.ok(!bunkerAtDoor(b, b.entry) || b.entry.x < b.room.x0 + 1.0);
  }
});

test("Listening Room furniture stands on the floor, clear of the flyers and the doorway", () => {
  const b = bunkerById("listening-room")!;
  const f = listeningRoomFurniture(b);
  for (const box of [f.plinth, ...f.speakers]) {
    assert.ok(box.x - box.halfX > b.room.x0 + 1.5 && box.x + box.halfX < b.room.x1 + 1e-9);
    assert.ok(box.z - box.halfZ > b.room.z0 && box.z + box.halfZ < b.room.z1);
    assert.ok(box.height < BUNKER_ROOM.height - .5);
  }
  assert.ok(f.speakers.every((sp) => sp.height >= 1.9), 'speaker stacks stand tall');
  assert.ok(f.plinth.height >= .9 && f.plinth.halfZ >= .8, 'turntable plinth is substantial');
  for (const s of listeningRoomPosterSlots(b))
    for (const sp of f.speakers)
      assert.ok(Math.abs(s.centre.z - sp.z) > sp.halfZ + .39 || Math.abs(s.centre.x - sp.x) > .4, `${s.id} not behind a speaker`);
});

test("Locker Room holds a locker per sport and a banner per team", () => {
  const b = bunkerById("locker-room")!;
  const {lockers, banners, bench} = lockerRoomLayout(b);
  assert.equal(lockers.length, LOCKER_SPORTS.length);
  assert.equal(banners.length, LOCKER_ROOM_TEAMS.length);
  for (const l of lockers) {
    assert.ok(l.centre.x - LOCKER.width / 2 > b.room.x0 + 1.2 && l.centre.x + LOCKER.width / 2 < b.room.x1 - .5);
    const wallGap = Math.min(Math.abs(l.centre.z - b.room.z0), Math.abs(l.centre.z - b.room.z1));
    assert.ok(Math.abs(wallGap - (LOCKER.depth / 2 + .02)) < 1e-9, "locker backs onto a wall");
  }
  for (let i = 0; i < lockers.length; i++) for (let j = i + 1; j < lockers.length; j++) {
    const a = lockers[i].centre, c = lockers[j].centre;
    assert.ok(Math.abs(a.z - c.z) > 1 || Math.abs(a.x - c.x) >= LOCKER.width, "lockers do not overlap");
  }
  for (const banner of banners) assert.ok(Math.abs(banner.centre.x - b.room.x1) < .1 && banner.centre.y < b.room.roofY - .9);
  assert.ok(bench.z - bench.halfZ > b.room.z0 + LOCKER.depth + .8 && bench.z + bench.halfZ < b.room.z1 - LOCKER.depth - .8);
});

test("Locker Room content is local, linked to real pages, and invents nothing", () => {
  for (const team of LOCKER_ROOM_TEAMS) {
    assert.ok(existsSync("public" + team.crest), team.crest);
    assert.match(team.href, /^https:\/\/www\./);
  }
  assert.deepEqual(LOCKER_ROOM_TEAMS.map((t) => t.id), ["chelsea", "patriots", "warriors"]);
  for (const sport of LOCKER_SPORTS) {
    for (const link of sport.links ?? []) {
      const route = "app" + link.href + "/page.tsx";
      assert.ok(existsSync(route), `${sport.id} links to an existing page: ${route}`);
    }
    const route = "app" + sport.highlights.href.split("#")[0] + "/page.tsx";
    assert.ok(existsSync(route), `${sport.id} highlights land on a real page: ${route}`);
    if (sport.highlights.status === "coming")
      assert.ok(sport.highlights.href.startsWith("/athlete"), `${sport.id} coming-soon lands on the profile`);
  }
  assert.equal(SPORTS_ACHIEVEMENTS.length, 0, "achievements stay empty until Sid supplies them");
});

test("a fall pours off the cliff into the sea between the two bunkers", () => {
  const [a, b] = CLIFF_BUNKERS;
  assert.ok(CLIFF_FALLS.z < Math.max(a.z, b.z) - BUNKER_ROOM.buttressHalfWidth - 1);
  assert.ok(CLIFF_FALLS.z > Math.min(a.z, b.z) + BUNKER_ROOM.buttressHalfWidth + 1);
  assert.ok(CLIFF_FALLS.top - SEA_SURFACE > 8, "falls from the cliff top");
  assert.ok(isWater({x: CLIFF_FALLS.x, z: CLIFF_FALLS.z}), "lands in the sea, not on rock");
  assert.ok(!isWater({x: CLIFF_FALLS.lipX + .1, z: CLIFF_FALLS.z}), "leaves from dry land");
  // It drops down a gully: no rock stands out in front of the water.
  for (let dz = -CLIFF_FALLS.width / 2; dz <= CLIFF_FALLS.width / 2; dz += .1)
    for (let y = SEA_SURFACE; y < CLIFF_FALLS.top; y += .3)
      assert.ok(cliffFaceBaseX(CLIFF_FALLS.z + dz) - cliffRockOffset(CLIFF_FALLS.z + dz, y) > CLIFF_FALLS.x + .05);
});

test("the rock face runs the whole west cliff and always covers the island's slope", () => {
  for (let z = CLIFF_FACE_RANGE.z0; z <= CLIFF_FACE_RANGE.z1; z += .1) {
    const cell = cliffCell(z), lip = cliffLip(z);
    assert.ok(cell.seaward < coastlineX(z) - .35 && cell.landward >= coastlineX(z) - .35);
    assert.ok(cliffFaceBaseX(z) <= cell.seaward + 1e-9, `face is seaward of the slope at ${z.toFixed(1)}`);
    assert.ok(lip.x >= cell.landward - 1e-9, `cap reaches the land at ${z.toFixed(1)}`);
    assert.ok(lip.x - cliffFaceBaseX(z) < 6, `no long overhang at ${z.toFixed(1)}`);
    // Big Sur-tall where the bunkers are, still a cliff at the ends.
    assert.ok(lip.y - SEA_SURFACE > 2, `cliff height at ${z.toFixed(1)}`);
  }
  // Jointed blocks everywhere else, never more than CLIFF_ROCK.maxOffset proud of the face.
  let blocked = 0, deep = 0, joints = 0, samples = 0;
  for (let z = CLIFF_FACE_RANGE.z0 + 1; z <= CLIFF_FACE_RANGE.z1 - 1; z += .23)
    for (let y = SEA_SURFACE - 3; y < 8; y += .29) {
      const s = cliffRockSample(z, y);
      assert.ok(s.offset >= 0 && s.offset <= CLIFF_ROCK.maxOffset);
      if (s.block) blocked++; else joints++;
      if (s.offset > 1) deep++;
      samples++;
    }
  assert.ok(blocked / samples > .6, `the face is mostly granite blocks (${(blocked / samples).toFixed(2)})`);
  assert.ok(deep > 300, `blocks stand a metre or more proud in places (${deep})`);
  assert.ok(joints / samples > .05 && joints / samples < .4, `joints and grooves cut between them (${(joints / samples).toFixed(2)})`);
});

test("granite blocks are clean convex solids that never overlap", () => {
  const blocks = cliffRockBlocks();
  assert.ok(blocks.length > 120 && blocks.length < 500, `${blocks.length} blocks`);
  for (const b of blocks) {
    assert.ok(b.poly.length >= 3);
    for (let i = 0; i < b.poly.length; i++) {
      const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length], r = b.poly[(i + 2) % b.poly.length];
      const cross = (q.z - p.z) * (r.y - q.y) - (q.y - p.y) * (r.z - q.z);
      assert.ok(cross >= -1e-9, `block ${b.id} is convex and counter-clockwise`);
      assert.ok(p.y < cliffLip(p.z).y - .1, `block ${b.id} stays under the lip`);
      assert.ok(p.z >= CLIFF_FACE_RANGE.z0 && p.z <= CLIFF_FACE_RANGE.z1);
      const off = rockBlockOffset(b, p.z, p.y);
      assert.ok(off > 0 && off <= CLIFF_ROCK.maxOffset);
    }
  }
  // Any point is in at most one block, so faces never z-fight.
  for (let z = -80; z <= -50; z += .31) for (let y = 0; y < 8; y += .37) {
    let inside = 0;
    for (const b of blocks) {
      let ok = true;
      for (let i = 0; i < b.poly.length && ok; i++) {
        const p = b.poly[i], q = b.poly[(i + 1) % b.poly.length];
        if ((q.z - p.z) * (y - p.y) - (q.y - p.y) * (z - p.z) < 0) ok = false;
      }
      if (ok) inside++;
    }
    assert.ok(inside <= 1, `(${z.toFixed(2)}, ${y.toFixed(2)}) is in ${inside} blocks`);
  }
});

test("the swing chimney is clean rock and each mouth is a round opening", () => {
  for (const b of CLIFF_BUNKERS) {
    for (let y = b.floorY; y < b.buttress.top - .3; y += .2) {
      assert.ok(cliffRockOffset(b.z, y) < .12, `${b.id} swing line clear at y=${y.toFixed(1)}`);
      assert.ok(cliffRockOffset(b.z + .3, y) < .12, `${b.id} beside the swing line at y=${y.toFixed(1)}`);
      assert.ok(cliffRockOffset(b.z - .8, y) < .12, `${b.id} chimney is wide enough at y=${y.toFixed(1)}`);
    }
    const m = bunkerMouth(b);
    assert.ok(m.y - m.ry <= b.floorY + .05 && m.y + m.ry >= b.floorY + 2.1, `${b.id} mouth is tall enough to walk in`);
    assert.ok(m.rz < BUNKER_ROOM.tunnelHalfWidth, `${b.id} mouth fits the tunnel`);
    assert.ok(inBunkerMouth(b, b.z, b.floorY + 1) && !inBunkerMouth(b, b.z + 1.2, b.floorY + 1));
    // The visitor steps through the opening, not through rock.
    const step = bunkerVinePose(b, .95);
    assert.ok(inBunkerMouth(b, step.point.z, step.y + .9), `${b.id} body passes through the mouth`);
  }
});

test("the vine rig hangs past the mouth and the tail shortens as the grip slides down", () => {
  for (const b of CLIFF_BUNKERS) {
    const rig = bunkerVineRig(b);
    assert.ok(rig.pivot.x < b.faceX && rig.pivot.y > b.buttress.top + 2.5, "branch tip overhangs the face");
    assert.ok(rig.treeBase.x > b.top.x && !isWater(rig.treeBase), "tree rooted on land");
    // Grip at the top holds the vine part-way along: a long tail hangs below.
    const grab = bunkerVinePose(b, .24);
    const tailAtGrab = Math.hypot(grab.tail.x - grab.hand.x, grab.tail.y - grab.hand.y);
    assert.ok(tailAtGrab > 2, `${b.id} tail below the grip at the top (${tailAtGrab.toFixed(2)} m)`);
    // At the mouth the hands hold the very end.
    const land = bunkerVinePose(b, .80);
    const tailAtLand = Math.hypot(land.tail.x - land.hand.x, land.tail.y - land.hand.y);
    assert.ok(tailAtLand < .35, `${b.id} hands at the vine end on landing (${tailAtLand.toFixed(2)} m)`);
    // Legs tuck mid-swing and extend for the landing; lean stays believable.
    assert.ok(bunkerVinePose(b, .52).legTuck > .7, "tucked through the bottom");
    assert.ok(bunkerVinePose(b, .79).legTuck < .35, "extended for the landing");
    for (let i = 0; i <= 100; i++) {
      const p = bunkerVinePose(b, i / 100);
      assert.ok(Math.abs(p.lean) < .6 && p.legTuck >= 0 && p.legTuck <= 1);
    }
    // Endpoints exact: start where told, finish inside the tunnel.
    const start = {x: b.top.x + 1.1, z: b.z + .4, y: terrainHeight(b.top.x + 1.1, b.z + .4)};
    const first = bunkerVinePose(b, 0, start), end = bunkerVinePose(b, 1, start);
    assert.equal(first.point.x, start.x); assert.equal(first.y, start.y);
    assert.ok(end.point.x > b.faceX && end.y === b.floorY && end.veil === 1);
  }
});

test("the doorway portal seals by overlap, with a flush threshold", () => {
  for (const b of CLIFF_BUNKERS) {
    const a = bunkerDoorwayAssembly(b), tn = b.tunnel, rm = b.room;
    // Blast door larger than the opening on all four sides, edges embedded.
    assert.ok(a.door.z0 < a.opening.z0 - .1 && a.door.z1 > a.opening.z1 + .1, `${b.id} door side overlap`);
    assert.ok(a.door.y0 < a.opening.y0 && a.door.y1 > a.opening.y1 + .05, `${b.id} door top/bottom overlap`);
    // Reveal tube spans from inside the tunnel to the frame's room face,
    // and its bore is narrower than the frame opening on every side, so no
    // oblique sightline slips between liner, wall and frame.
    for (const q of a.reveal) {
      assert.ok(q.x0 < rm.x0 - .3 && q.x1 >= rm.x0 + .02, `${b.id} reveal spans wall`);
    }
    const bore = {
      z0: Math.max(...a.reveal.filter((q) => q.z1 < b.z).map((q) => q.z1)),
      z1: Math.min(...a.reveal.filter((q) => q.z0 > b.z).map((q) => q.z0)),
      y1: Math.min(...a.reveal.filter((q) => q.y0 > b.floorY + 1).map((q) => q.y0)),
    };
    assert.ok(bore.z0 > tn.z0 && bore.z1 < tn.z1 && bore.y1 < tn.roofY, `${b.id} reveal bore inside tunnel`);
    // Frame is shallow trim overlapping the wall, not a proud picture frame.
    for (const q of a.frame) assert.ok(q.x1 - rm.x0 <= .03 && q.x0 < rm.x0 - .1, `${b.id} frame integrated`);
    // Threshold flush with the floor and ending at the wall face.
    assert.ok(a.threshold.y1 - rm.floorY <= .01, `${b.id} threshold flush`);
    assert.ok(a.threshold.x1 - rm.x0 <= .03, `${b.id} threshold does not ramp into the room`);
  }
});

test("Grove return clears both distant dressing groups and each approach restores its own detail", () => {
  for (const {top} of CLIFF_BUNKERS) {
    // PR 264 failed at player (0, 11), with an 8.5-unit camera boom.
    for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const camera = {x: 8.5 * Math.cos(angle), z: 11 + 8.5 * Math.sin(angle)};
      assert.equal(bunkerDetailVisible(camera, top, true), false);
    }
    const boundary = {x: top.x + 45, z: top.z};
    assert.equal(bunkerDetailVisible(boundary, top, false), false);
    assert.equal(bunkerDetailVisible(top, top, false), true);
    assert.equal(bunkerDetailVisible(boundary, top, true), true);
  }
});
