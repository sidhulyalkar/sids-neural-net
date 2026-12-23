import assert from "node:assert/strict";
import test from "node:test";
import {
  athletePanel, gamePanel, isKnownHref, posterPanel, sportPanel,
  teamPanel, turntablePanel, type PanelInfo,
} from "../lib/world/panelInfo";
import {LINEUP_POSTERS} from "../lib/world/lineupPosters";
import {LOCKER_ROOM_TEAMS, LOCKER_SPORTS} from "../lib/world/lockerRoom";
import {arcadeGames} from "../src/data/arcadeGames";

const allPanels = (): [string, PanelInfo][] => [
  ...LINEUP_POSTERS.map((p, i) =>
    [`poster ${p.year}`, posterPanel(p, i, LINEUP_POSTERS.length)] as [string, PanelInfo]),
  ["turntable", turntablePanel(LINEUP_POSTERS[LINEUP_POSTERS.length - 1], LINEUP_POSTERS.length)],
  ...LOCKER_SPORTS.map((s) => [`locker ${s.id}`, sportPanel(s)] as [string, PanelInfo]),
  ...LOCKER_ROOM_TEAMS.map((t) => [`team ${t.id}`, teamPanel(t)] as [string, PanelInfo]),
  ["athlete plaque", athletePanel()],
  ...arcadeGames.map((g, i) =>
    [`game ${g.slug}`, gamePanel({...g, href: `/arcade/${g.slug}`}, i, arcadeGames.length)] as [string, PanelInfo]),
];

test("every clickable panel is informative: title, context, facts, actions", () => {
  for (const [name, info] of allPanels()) {
    assert.ok(info.eyebrow.length > 0, `${name} eyebrow`);
    assert.ok(info.title.length > 0, `${name} title`);
    assert.ok(info.context.length > 20, `${name} context`);
    assert.ok(info.facts.length >= 3, `${name} has ${info.facts.length} facts`);
    for (const f of info.facts) {
      assert.ok(f.label.length > 0 && f.value.length > 0, `${name} fact ${f.label}`);
    }
    assert.ok(info.actions.length >= 1, `${name} actions`);
  }
});

test("no panel ships a dead link", () => {
  for (const [name, info] of allPanels()) {
    for (const a of info.actions) {
      assert.ok(isKnownHref(a.href), `${name}: ${a.label} -> ${a.href}`);
      if (a.external) assert.ok(a.href.startsWith("https://"), `${name} external ${a.href}`);
    }
  }
});

test("locker highlights stay the single source of truth", () => {
  for (const s of LOCKER_SPORTS) {
    const info = sportPanel(s);
    assert.equal(info.actions[0].href, s.highlights.href, s.id);
    assert.ok(info.actions.some((a) => a.href === `/athlete#sport-${s.id}`), s.id);
    if (s.highlights.status === "coming")
      assert.ok(info.facts.some((f) => f.value.includes("Coming")), s.id);
  }
});

test("team panels carry crest attribution and the official homepage", () => {
  for (const t of LOCKER_ROOM_TEAMS) {
    const info = teamPanel(t);
    assert.ok(info.credit && info.credit.includes("fan tribute"), t.id);
    assert.ok(info.actions.some((a) => a.href === t.href && a.external), t.id);
  }
});

test("poster panels step the full 2014-2026 series with mixes", () => {
  assert.equal(LINEUP_POSTERS.length, 13);
  LINEUP_POSTERS.forEach((p, i) => {
    const info = posterPanel(p, i, LINEUP_POSTERS.length);
    assert.ok(info.actions.some((a) => a.href === `/lineups#y${p.year}`));
    if (p.mix)
      assert.ok(info.actions.some((a) => a.href === `https://open.spotify.com/playlist/${p.mix}`));
  });
});
