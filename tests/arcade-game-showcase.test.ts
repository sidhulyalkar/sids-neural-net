import assert from "node:assert/strict";
import {existsSync, statSync} from "node:fs";
import test from "node:test";
import {ARCADE_GAME_SHOWCASE, SHOWCASE_PANEL, showcaseForPanel, showcasePanelSlots} from "../lib/world/arcadeGameShowcase";
import {ARCADE_CAVERN_MURALS} from "../lib/world/arcadeCavernArtManifest";
import {arcadeCaveFloorHeight, arcadeInside} from "../lib/world/model";
import {arcadeGames} from "../src/data/arcadeGames";

test("each game bay shows its real title screen and four README boards", () => {
  const playable = arcadeGames.filter((g) => g.status === "playable");
  assert.deepEqual(ARCADE_GAME_SHOWCASE.map((g) => g.id), playable.map((g) => g.slug));
  for (const game of ARCADE_GAME_SHOWCASE) {
    assert.equal(playable[game.gameIndex].slug, game.id, "game index matches the niche's game target");
    assert.equal(game.repo, playable[game.gameIndex].repoUrl);
    for (const src of [game.screen, game.screenMobile]) {
      assert.ok(existsSync("public" + src), src);
      assert.ok(statSync("public" + src).size > 8000, `${src} looks empty`);
    }
    assert.equal(game.panels.length, 4);
    for (const p of game.panels) {
      assert.ok(p.kicker && p.title && p.lines.length >= 2 && p.lines.length <= 4, `${game.id}: ${p.title}`);
      for (const line of p.lines) assert.ok(line.length <= 140, `${game.id} line stays short: ${line}`);
    }
  }
});

test("boards hang at eye level beside their bay, clear of the niche rock, photos and each other", () => {
  const slots = showcasePanelSlots(), P = SHOWCASE_PANEL;
  assert.equal(slots.length, 12);
  const shasta = ARCADE_CAVERN_MURALS.find((m) => m.id === "shasta-portrait")!;
  const games = ARCADE_CAVERN_MURALS.find((m) => m.id === "my-games-gallery")!;
  for (const s of slots) {
    assert.ok(arcadeInside(s.view), `${s.id} reading spot is inside the cave`);
    const floor = arcadeCaveFloorHeight({x: 16, z: s.centre.z});
    assert.ok(s.centre.y - P.height / 2 > floor + .5 && s.centre.y + P.height / 2 < floor + 2.6, `${s.id} eye level`);
    assert.ok(Math.abs(Math.hypot(s.normal.x, s.normal.z) - 1) < 1e-9);
    assert.equal(showcaseForPanel(s.id)?.game.gameIndex, s.gameIndex);
    if (s.gameIndex === 1) {
      assert.ok(s.centre.x + P.width / 2 < 13.44 || s.centre.x - P.width / 2 > 18.56, `${s.id} clear of the back niche`);
      assert.ok(s.centre.x - P.width / 2 > 9.8 && s.centre.x + P.width / 2 < 22.2, `${s.id} on the back wall`);
    } else {
      const reach = Math.abs(s.normal.z) * P.width / 2 + .05;
      assert.ok(s.centre.z + reach < -69.56, `${s.id} clear of the side niche rock`);
      if (s.gameIndex === 0) assert.ok(s.centre.z - reach > shasta.z1, `${s.id} clear of Shasta`);
      else assert.ok(s.centre.z - reach > games.z1, `${s.id} clear of the game poster wall`);
      // Faces into the cave.
      assert.ok(s.gameIndex === 0 ? s.normal.x > .5 : s.normal.x < -.5);
    }
  }
  for (let i = 0; i < slots.length; i++) for (let j = i + 1; j < slots.length; j++) {
    const a = slots[i].centre, b = slots[j].centre;
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > P.width + .05, `${slots[i].id}/${slots[j].id} overlap`);
  }
  assert.equal(showcaseForPanel("game:1"), null);
});
