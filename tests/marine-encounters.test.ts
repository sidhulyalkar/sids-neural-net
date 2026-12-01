import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import {
  bestOfEach,
  encountered,
  localFacts,
  marineSpecies,
  momentOf,
  photosFor,
  placesOf,
  playlist,
  tripFor,
  trips,
} from '../src/data/marineEncounters';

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
        if (file.startsWith('/marine/')) {
          assert.ok(existsSync(join(process.cwd(), 'public', file)), `${file} is missing from public/`);
        } else {
          const url = new URL(file);
          assert.equal(url.protocol, 'https:');
          assert.ok(!/googleusercontent\.com$|photos\.google\.com$|photos\.app\.goo\.gl$/.test(url.hostname));
        }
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
  assert.deepEqual(
    reel.map((r) => r.speciesId),
    shown.map((s) => s.id),
  );
  assert.equal(
    playlist().length,
    shown.reduce((n, s) => n + s.media.length, 0),
  );
  for (const s of shown) assert.equal(reel.find((r) => r.speciesId === s.id)?.video, s.media[0].video);
});

test('a clip is placed by its date, and a species by the trips its clips come from', () => {
  assert.equal(tripFor('2024-12-26')?.short, "Bora Bora & Mo'orea");
  assert.equal(tripFor('2025-12-21')?.short, 'Los Cabos');
  assert.equal(tripFor('2023-06-01'), undefined);
  assert.equal(tripFor(undefined), undefined);
  const shark = marineSpecies.find((s) => s.id === 'shark')!;
  const media = [
    { video: 'a', poster: 'a', durationSeconds: 5, aspectRatio: '16 / 9', date: '2024-12-26' },
    { video: 'b', poster: 'b', durationSeconds: 5, aspectRatio: '16 / 9', date: '2024-12-27' },
  ] as const;
  assert.deepEqual(placesOf(shark, [...media]), ["Bora Bora & Mo'orea, French Polynesia"]);
  assert.equal(localFacts(shark, [...media])[0].trip.id, 'french-polynesia-2024');
  assert.deepEqual(localFacts(shark, [{ ...media[0], date: '2025-12-21' }]), []);
  // the whale keeps its own place
  const whale = marineSpecies.find((s) => s.id === 'blue_whale')!;
  assert.deepEqual(placesOf(whale, []), ['Los Cabos, Baja California Sur']);
  // every trip's local facts belong to a real trip
  for (const s of marineSpecies)
    for (const id of Object.keys(s.local ?? {}))
      assert.ok(
        trips.some((t) => t.id === id),
        id,
      );
});

test('a moment shows a behaviour only from a description the owner marked right', () => {
  const manta = marineSpecies.find((s) => s.id === 'manta_ray')!;
  const base = { video: 'v', poster: 'p', durationSeconds: 8, aspectRatio: '16 / 9' as const, date: '2024-12-26' };
  const plain = momentOf(manta, { ...base, ticks: ['manta_ray', 'fish_school', 'companion'] });
  assert.equal(plain.behaviour, undefined);
  assert.equal(plain.meaning, undefined);
  assert.deepEqual(plain.alsoThere, ['a school of fish', 'with a friend']); // its own animal is not repeated
  const checked = momentOf(manta, {
    ...base,
    seen: { behaviour: 'at_cleaning_station', count: 2, lifeStage: 'unclear', model: 'm', checkedBy: 'owner' },
  });
  assert.equal(checked.behaviour, 'at a cleaning station');
  assert.match(checked.meaning ?? '', /wrasse/);
  assert.equal(checked.count, 2);
  assert.equal(checked.stage, undefined);
  const turtle = marineSpecies.find((s) => s.id === 'hawksbill_turtle')!;
  assert.deepEqual(momentOf(turtle, { ...base, ticks: ['sea_turtle'] }).alsoThere, []);
});

test('the import files French Polynesia turtles as hawksbills and keeps only owner-checked descriptions', () => {
  const out = execFileSync(
    'python3',
    [
      '-c',
      `import importlib.util, json, sys
spec = importlib.util.spec_from_file_location("imp", "scripts/import-klip-marine.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
trips = json.load(open("src/data/marineTrips.json"))["trips"]
print(json.dumps([m.species_for("sea_turtle", "2024-12-26", trips), m.species_for("sea_turtle", "2025-12-21", trips),
  m.species_for("sea_turtle", None, trips), m.species_for("shark", "2024-12-26", trips), m.species_for("whale", "2024-12-26", trips),
  m.public_seen({"seen": {"behaviour": "feeding", "model": "q", "checkedBy": "owner", "key": "k"}}),
  m.public_seen({"seen": {"behaviour": "feeding", "model": "q"}})]))`,
    ],
    { encoding: 'utf8' },
  );
  assert.deepEqual(JSON.parse(out), [
    'hawksbill_turtle',
    'sea_turtle',
    'sea_turtle',
    'shark',
    null,
    { behaviour: 'feeding', model: 'q', checkedBy: 'owner' },
    null,
  ]);
});


test('new owner animal categories have field guide entries', () => {
  for (const id of ['dolphin', 'octopus', 'eel', 'needlefish', 'other_animal']) {
    assert.ok(marineSpecies.some((s) => s.id === id), id);
  }
});
