import assert from 'node:assert/strict';
import test from 'node:test';
import { LINEUP_YEARS, lineupFor, lineups, PREP, SERIES, THEMES } from '../src/data/lineups';
import { libraryYears, playlists, wrapped } from '../src/data/spotify';

const sid = /^[0-9A-Za-z]{22}$/;

test('spotify data is well formed', () => {
  for (const [y, list] of Object.entries(wrapped)) {
    assert.ok(list.length >= 20, y);
    for (const a of list) {
      assert.match(a.id, sid);
      assert.match(a.trackId, sid);
      assert.ok(a.best >= 1 && a.best <= 100);
    }
  }
  for (const [y, v] of Object.entries(libraryYears)) {
    assert.ok(v.adds > 0, y);
    for (const a of v.artists) assert.match(a.id, sid);
  }
  assert.ok(playlists.length >= 30);
});

test('every lineup year has a theme, a full bill and unique artists', () => {
  assert.deepEqual(LINEUP_YEARS, Object.keys(THEMES).map(Number));
  for (const l of lineups()) {
    const all = l.tiers.flatMap((t) => t.artists);
    assert.equal(l.tiers[0].tier, 'headline', String(l.year));
    assert.equal(l.tiers[0].artists.length, 3, String(l.year));
    assert.ok(all.length >= 20, String(l.year));
    assert.equal(new Set(all.map((a) => a.spotify)).size, all.length, String(l.year));
  }
});

test('the bill follows the listening', () => {
  assert.ok(lineupFor(2019).tiers[0].artists.some((a) => a.name === 'Illenium'));
  assert.ok(lineupFor(2022).tiers[0].artists.some((a) => a.name === 'Subtronics'));
  assert.equal(lineupFor(2019).stats.wrappedTop?.title, 'Island (feat. Nevve)');
  assert.ok(lineupFor(2026).sources.includes('library') && !lineupFor(2026).sources.includes('wrapped'));
});

test('shows that year light up artists, and prep playlists land on their show', () => {
  const l19 = lineupFor(2019).tiers.flatMap((t) => t.artists);
  assert.ok(l19.find((a) => a.name === 'Illenium')?.live.some((c) => c.id === 'edc-2019'));
  assert.equal(PREP.length, PREP.filter((p) => playlists.some((x) => x.id === p.playlist)).length);
  assert.ok(lineupFor(2025).prep.some((p) => p.concert.id === 'wobbleland-2025'));
});

test('every edition has a Sid pun, a plain vibe and a nod, and names are unique', () => {
  const names = Object.values(THEMES).map((t) => t.name);
  assert.equal(new Set(names).size, names.length);
  for (const t of Object.values(THEMES)) {
    assert.match(t.name, /sid|hulya/i, t.name);
    assert.ok(t.vibe && t.nod, t.name);
  }
  assert.match(SERIES, /hulyalkar/i);
});

test('crates are the playlists started that year, never the hidden one', () => {
  assert.ok(lineupFor(2023).crates.some((c) => c.name === 'EZØØ 2023 ™'));
  for (const l of lineups()) for (const c of l.crates) assert.ok(c.from === l.year && c.id !== 'liked' && c.name !== '8==D');
});
