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

test('every edition has its own name, a plain vibe and a nod, and no name puns on Sid', () => {
  const names = Object.values(THEMES).map((t) => t.name);
  assert.equal(new Set(names).size, names.length);
  for (const t of Object.values(THEMES)) {
    assert.doesNotMatch(t.name, /\bsid|hulya/i, t.name);
    assert.ok(t.vibe && t.nod, t.name);
  }
  assert.equal(SERIES, 'Auditory Cortex');
});

test('crates are the playlists started that year, never the hidden one', () => {
  assert.ok(lineupFor(2023).crates.some((c) => c.name === 'EZØØ 2023 ™'));
  for (const l of lineups()) for (const c of l.crates) assert.ok(c.from === l.year && c.id !== 'liked' && c.name !== '8==D');
});

test('every year has its own poster style, typeface pairing and layout', async () => {
  const { POSTER } = await import('../components/lineups/posterStyles');
  for (const y of LINEUP_YEARS) assert.ok(POSTER[y], `poster for ${y}`);
  const layouts = LINEUP_YEARS.map((y) => POSTER[y].layout);
  assert.equal(new Set(layouts).size, layouts.length);
  const heroes = LINEUP_YEARS.map((y) => POSTER[y].hero.family.split(',')[0]);
  assert.ok(new Set(heroes).size >= 12, 'nearly every year has its own display face');
  for (const y of LINEUP_YEARS) assert.match(POSTER[y].lineage, /^After /);
});

test('artist links are verified handles keyed to billed Spotify IDs, and fallbacks are searches', async () => {
  const { artistLinks } = await import('../src/data/artistLinks');
  const { linksFor } = await import('../components/lineups/ArtistCard');
  const billed = new Set(lineups().flatMap((l) => l.tiers.flatMap((t) => t.artists.map((a) => a.spotify))));
  const ids = Object.keys(artistLinks);
  assert.ok(ids.length >= 200);
  for (const id of ids) {
    assert.ok(billed.has(id), id);
    const l = artistLinks[id];
    for (const v of [l.ig, l.sc, l.x, l.tt, l.bc]) if (v) assert.doesNotMatch(v, /[\s/?#]|^https?:/);
    if (l.yt) assert.match(l.yt, /^UC[\w-]{22}$/);
  }
  const a = lineupFor(2019).tiers[0].artists.find((x) => x.name === 'Illenium')!;
  const L = linksFor({ ...a, soundcloudUrl: 'https://soundcloud.com/illeniumofficial', verified: true }, artistLinks[a.spotify]);
  assert.equal(L.listen[0].href, `https://open.spotify.com/artist/${a.spotify}`);
  assert.ok(L.follow.some((x) => x.label === 'Instagram' && x.verified));
  const unknown = linksFor({ ...a, name: 'Nobody Known', soundcloudUrl: '', verified: false }, undefined);
  for (const x of [...unknown.listen, ...unknown.follow, ...unknown.dig]) assert.ok(x.verified ? x.label === 'Spotify' : /search|results/.test(x.href), x.href);
});

test('every year links a Spotify AI mix', () => {
  for (const l of lineups()) assert.match(l.mix?.id ?? '', /^[0-9A-Za-z]{22}$/, String(l.year));
});
