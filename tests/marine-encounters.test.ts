import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { bestOfEach, encountered, marineSpecies, photosFor, playlist } from '../src/data/marineEncounters';

test('every species has a unique id and the notes the page renders', () => {
  const ids = marineSpecies.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of marineSpecies) {
    assert.ok(s.commonName && s.recognize && s.lifeStage && s.behaviour, s.id);
    assert.ok(s.remarkable.length > 0, s.id);
  }
});

test('only species with footage are shown, and every file they name exists', () => {
  const shown = encountered();
  assert.ok(shown.some((s) => s.id === 'blue_whale'));
  for (const s of shown) {
    assert.ok(s.media.length > 0);
    for (const m of s.media) {
      for (const file of [m.video, m.poster]) {
        assert.ok(file.startsWith('/marine/'), file);
        assert.ok(existsSync(join(process.cwd(), 'public', file)), `${file} is missing from public/`);
      }
      assert.match(m.aspectRatio, /^\d+ \/ \d+$/);
    }
  }
});

test('pinned notes stay short enough to read at a glance', () => {
  for (const s of marineSpecies) {
    for (const note of s.stickies ?? []) assert.ok(note.text.length <= 60, `${s.id}: ${note.text}`);
  }
});

test('photos exist and their pins sit inside the picture', () => {
  for (const s of marineSpecies) {
    for (const photo of photosFor(s.id)) {
      assert.ok(existsSync(join(process.cwd(), 'public', photo.src)), photo.src);
      assert.ok(photo.alt.length > 10 && photo.caption);
      for (const pin of photo.pins ?? []) assert.ok(pin.x > 0 && pin.x < 1 && pin.y > 0 && pin.y < 1, pin.label);
    }
  }
});

test('the reel has one best clip per filmed animal and the theatre has every clip', () => {
  const shown = encountered();
  const reel = bestOfEach();
  assert.deepEqual(reel.map((r) => r.speciesId), shown.map((s) => s.id));
  assert.equal(playlist().length, shown.reduce((n, s) => n + s.media.length, 0));
  for (const s of shown) assert.equal(reel.find((r) => r.speciesId === s.id)?.video, s.media[0].video);
});
