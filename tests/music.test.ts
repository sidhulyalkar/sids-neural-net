import assert from 'node:assert/strict';
import test from 'node:test';
import { artistIndex } from '../src/data/concerts';
import {
  artistLinks,
  crates,
  linksFor,
  mostLikedNotSeen,
  posterTiers,
  scEmbed,
  setRecordings,
  smallRoomToBigStage,
  tasteByYear,
  tasteSummary,
} from '../src/data/music';
import { concerts } from '../src/data/concerts';

const path = /^\/[a-z0-9_-]+(\/[a-z0-9_.%-]+)*$/i;

test('every link key is an artist on the concerts page, and every path is a SoundCloud path', () => {
  const names = new Set(artistIndex().map((a) => a.name));
  for (const [name, l] of Object.entries(artistLinks)) {
    assert.ok(names.has(name), name);
    if (l.profile) assert.match(l.profile, /^\/[a-z0-9_-]+$/i, name);
    if (l.track) assert.match(l.track.path, path, name);
    assert.ok(l.likes >= 1, name);
  }
});

test('links fall back to searches, never a guessed account', () => {
  const unknown = linksFor('Funtcase');
  assert.equal(unknown.verified, false);
  assert.match(unknown.soundcloud, /soundcloud\.com\/search\/people\?q=Funtcase/);
  assert.match(unknown.spotify, /open\.spotify\.com\/search\/Funtcase\/artists/);
  assert.equal(linksFor('Subtronics').soundcloud, 'https://soundcloud.com/subtronics');
  assert.match(scEmbed('/subtronics'), /^https:\/\/w\.soundcloud\.com\/player\/\?url=https%3A%2F%2Fsoundcloud\.com%2Fsubtronics/);
});

test('poster tiers bill everyone once, headliners first', () => {
  const tiers = posterTiers();
  const billed = tiers.flatMap((t) => t.artists.map((a) => a.name));
  assert.equal(new Set(billed).size, billed.length);
  assert.ok(tiers[0].artists.some((a) => a.name === 'Illenium'));
  assert.ok(tiers[0].artists.every((a) => a.shows.length >= 5));
  assert.ok(!billed.includes('Bloodsport'));
});

test('taste years are consistent and the drift goes from melodic to dubstep', () => {
  for (const y of tasteByYear) assert.ok(y.dubstep + y.melodic <= y.likes && y.sets <= y.likes, String(y.year));
  const s = tasteSummary();
  assert.ok(s.melodicThen > 50 && s.melodicNow < 10);
  assert.ok(s.dubstepNow > s.dubstepThen);
  assert.equal(s.fullCrates, 3);
});

test('insights come from the data', () => {
  const wooli = smallRoomToBigStage().find((x) => x.artist === 'Wooli');
  assert.ok(wooli && wooli.first.id === 'wooli-rise' && wooli.later.id === 'give-thanks-2023');
  const notSeen = mostLikedNotSeen().map((m) => m.name);
  assert.ok(notSeen.includes('Jkyl & Hyde') && !notSeen.includes('Subtronics'));
  const ids = new Set(concerts.map((c) => c.id));
  for (const r of setRecordings) assert.ok(ids.has(r.concert), r.concert);
});

test('crates have picks with SoundCloud paths and a note', () => {
  assert.equal(new Set(crates.map((c) => c.id)).size, crates.length);
  for (const c of crates) {
    assert.ok(c.picks.length >= 1 && c.note.length > 20, c.id);
    for (const p of c.picks) assert.match(p.path, path, c.id);
    assert.ok(!/8==D/.test(c.name));
  }
});
