import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { adventures, captions, legNotes, reefMoments } from '../src/data/marineJournal';
import {
  bestOfEach,
  clipKey,
  earthUrl,
  journal,
  journalClips,
  legFor,
  legOf,
  placed,
  notYetShown,
  encountered,
  localFacts,
  marineSpecies,
  mediaFor,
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
      for (const file of [m.video, m.poster, ...(m.sequence ? [m.sequence.video] : [])]) {
        if (file.startsWith('https://')) continue; // hosted with --media-base
        assert.ok(file.startsWith('/marine/'), file);
        assert.ok(existsSync(join(process.cwd(), 'public', file)), `${file} is missing from public/`);
      }
      assert.match(m.aspectRatio, /^\d+ \/ \d+$/);
    }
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
  assert.equal(journalClips().length, playlist().length);
});

test('the journal: trips as chapters, animals by the day first filmed, each place in Google Earth', () => {
  const chapters = journal();
  assert.deepEqual(chapters.map((c) => c.trip.id), ['french-polynesia-2024', 'los-cabos-2025']);
  for (const c of chapters) {
    for (const { entries } of c.legs) {
      // by day within each island; an entry whose day is unknown closes its island
      const dates = entries.map((e) => e.date ?? '9999');
      assert.deepEqual(dates, [...dates].sort());
    }
    for (const e of c.entries) for (const clip of e.clips) assert.equal(tripFor(clip.date)?.id, c.trip.id);
    for (const l of c.trip.legs) assert.match(earthUrl(l), /^https:\/\/earth\.google\.com\/web\/@-?\d/);
  }
  const anchors = chapters.flatMap((c) => c.entries.map((e) => e.anchor));
  assert.equal(new Set(anchors).size, anchors.length);
  // an animal met on two trips gets its facts once, the first time
  const fish = chapters.flatMap((c) => c.entries).filter((e) => e.species.id === 'fish');
  assert.deepEqual(fish.map((e) => e.first), [true, false]);
});

test('every filmed animal links to where its facts come from, and every fact has its question', () => {
  for (const s of encountered()) {
    assert.ok(s.sources?.length, `${s.id} has no source`);
    for (const src of s.sources!) assert.match(src.href, /^https:\/\//);
    assert.ok(!s.asks || s.asks.length === s.remarkable.length, `${s.id}: ${s.asks?.length} questions for ${s.remarkable.length} facts`);
  }
});

test('a clip is placed by its date, and a species by the trips its clips come from', () => {
  assert.equal(tripFor('2024-12-26')?.short, 'French Polynesia');
  assert.equal(legFor('2024-12-28')?.id, 'tahiti'); // the pearl museum afternoon, from photo locations
  assert.equal(tripFor('2025-12-21')?.short, 'Los Cabos');
  assert.equal(tripFor('2023-06-01'), undefined);
  assert.equal(tripFor(undefined), undefined);
  const shark = marineSpecies.find((s) => s.id === 'shark')!;
  const media = [
    { video: 'a', poster: 'a', durationSeconds: 5, aspectRatio: '16 / 9', date: '2024-12-26' },
    { video: 'b', poster: 'b', durationSeconds: 5, aspectRatio: '16 / 9', date: '2024-12-27' },
  ] as const;
  assert.deepEqual(placesOf(shark, [...media]), ["Tahiti, Mo'orea & Bora Bora, French Polynesia"]);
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

test('species only filmed on Sid’s own footage are never listed as met without a clip', () => {
  const unfilmed = notYetShown().map((s) => s.id);
  for (const s of marineSpecies.filter((x) => x.filmedOnly)) assert.ok(!unfilmed.includes(s.id), s.id);
  const keys = playlist().map(clipKey);
  assert.equal(new Set(keys).size, keys.length);
});

const hasFfmpeg = ['ffmpeg', 'ffprobe'].every((bin) => {
  try {
    execFileSync(bin, ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
});

test('the import brings every kept clip of each animal, best first, each file once', {
  skip: hasFfmpeg ? false : 'needs ffmpeg/ffprobe (the importer is a local authoring tool, not part of the build)',
}, () => {
  const dir = mkdtempSync(join(tmpdir(), 'klip-showcase-'));
  const out = mkdtempSync(join(tmpdir(), 'klip-media-'));
  // A copy, never the real list: other test files read src/data/marineMedia.json in parallel.
  const mediaJson = join(out, 'marineMedia.json');
  writeFileSync(mediaJson, readFileSync(join(process.cwd(), 'src/data/marineMedia.json'), 'utf8'));
  try {
    mkdirSync(join(dir, 'media'));
    const clip = (id: string, animal: string, extra: object = {}) => ({
      id, animal, date: '2024-12-27', durationS: 4, width: 1920, height: 1080, ...extra,
    });
    const highlights = [
      clip('s3', 'shark', { stars: 3, tier: 'keep', rank: 1 }),
      clip('s5', 'shark', { stars: 5, tier: 'best', rank: 2, sequence: { video: 'media/seq-1.mp4', parts: 3, durationS: 20 } }),
      clip('s4', 'shark', { stars: 4, tier: 'keep', rank: 3 }),
      clip('su', 'shark', { tier: 'keep', rank: 4 }),
      clip('both', 'stingray', { stars: 4, tier: 'keep', rank: 5 }),
      clip('both', 'shark', { stars: 4, tier: 'keep', rank: 5 }),
      clip('t1', 'sea_turtle', { stars: 4, tier: 'keep', rank: 6, date: '2024-12-25' }),
      clip('w1', 'whale', { stars: 4, tier: 'keep', rank: 7 }),
      clip('f1', 'shark', { stars: 5, tier: 'best', rank: 8, tags: ['shark', 'companion'] }),
    ];
    writeFileSync(join(dir, 'highlights.json'), JSON.stringify({ version: 'klip-highlight-showcase-v1', highlights }));
    for (const id of ['s3', 's5', 's4', 'su', 'both', 't1', 'w1', 'f1', 'seq-1']) {
      execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=c=navy:s=64x36:d=1', '-y', join(dir, 'media', `${id}.mp4`)]);
      writeFileSync(join(dir, 'media', `${id}.jpg`), 'jpg');
    }
    const run = (...extra: string[]) =>
      JSON.parse(
        execFileSync(
          'python3',
          ['scripts/import-klip-marine.py', '--showcase', dir, '--media-out', out, '--media-json', mediaJson,
            '--media-base', 'https://media.example.com/marine', ...extra],
          { encoding: 'utf8' },
        ),
      );
    const summary = run('--sequences');
    const media = JSON.parse(readFileSync(mediaJson, 'utf8'));
    const shark = media.species.shark.map((m: { klipId: string }) => m.klipId);
    assert.deepEqual(shark, ['s5', 's4', 'both', 's3', 'su']); // best, stars, Klip order, unrated last; no cap
    assert.equal(media.species.shark[0].sequence.video, 'https://media.example.com/marine/klip-seq-1.mp4');
    assert.deepEqual(media.species.stingray.map((m: { klipId: string }) => m.klipId), ['both']);
    assert.deepEqual(media.species.hawksbill_turtle.map((m: { klipId: string }) => m.klipId), ['t1']);
    assert.equal(media.species.blue_whale.length, 2); // hand-cut whale clips kept
    assert.deepEqual(summary.skippedAnimals, { whale: 1 });
    assert.deepEqual(summary.leftOutWithAFriend, ['f1']); // other people stay off the site
    assert.equal(summary.filesPlaced, 13); // 6 clips and posters, one sequence; "both" copied once, whale skipped
    const plain = run();
    assert.equal(plain.filesPlaced, 12); // no sequence without --sequences
    const floor = run('--min-stars', '4');
    assert.equal(floor.imported.shark, '3 clips: 5 4 4');
    const refused = (...extra: string[]) =>
      assert.throws(() =>
        execFileSync('python3', ['scripts/import-klip-marine.py', '--showcase', dir, '--dry-run', ...extra], {
          stdio: 'pipe',
        }),
      );
    refused('--media-out', out, '--media-base', 'https://photos.google.com/album/x'); // not a video host
    refused('--media-out', out); // files outside the repo need a URL
    writeFileSync(join(dir, 'media', 's3.mp4'), 'not a video');
    refused(); // a clip ffprobe cannot read could hide location tags: refused, not published
    writeFileSync(join(dir, 'highlights.json'), JSON.stringify({ version: 'klip-highlight-showcase-v1',
      highlights: [clip('../escape', 'shark', { stars: 5 })] }));
    refused(); // ids become file names
    writeFileSync(join(dir, 'highlights.json'), JSON.stringify({ highlights }));
    refused(); // not a Klip showcase
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(out, { recursive: true, force: true });
  }
});

test('each animal leads with its own clip, and the reel never repeats one', () => {
  const reel = bestOfEach().map((r) => r.video);
  assert.equal(new Set(reel).size, reel.length);
  const leads = encountered().map((s) => s.media[0].video);
  assert.equal(new Set(leads).size, leads.length);
  for (const c of playlist()) assert.ok(!(c.ticks ?? []).includes('companion'), `friend in ${c.video}`);
  for (const m of mediaFor('fish')) {
    const ticks = m.ticks ?? [];
    const named = ['manta_ray', 'eagle_ray', 'stingray', 'shark', 'sea_turtle'].some((t) => ticks.includes(t));
    assert.ok(!named || ticks.includes('fish_school') || ticks.includes('needlefish'), `fish: ${m.video} ${ticks}`);
  }
});

test('French Polynesia: Papeete, then Mo’orea, then Bora Bora; each clip on its island', () => {
  assert.equal(legFor('2024-12-20')?.id, 'papeete'); // the market breakfast, before the ferry
  assert.equal(legFor('2024-12-21')?.name, "Mo'orea");
  assert.equal(legFor('2024-12-23')?.id, 'moorea');
  for (const d of ['2024-12-25', '2024-12-26', '2024-12-27']) assert.equal(legFor(d)?.id, 'bora-bora');
  assert.equal(legFor('2025-12-21')?.id, 'los-cabos');
  for (const c of journal()) for (const { leg, entries } of c.legs) for (const e of entries) for (const clip of e.clips) assert.equal(legOf(clip)?.id, leg.id);
});

test('the hawksbill is on Mo’orea, the rays and manta on Bora Bora, and a hand-placed clip shows no day', () => {
  const where = (id: string) => journal().flatMap((c) => c.legs.flatMap((l) => l.entries.filter((e) => e.species.id === id).map(() => l.leg.id)));
  assert.deepEqual(where('hawksbill_turtle'), ['moorea']); // filed days later, so its file date says Bora Bora
  assert.deepEqual(where('eagle_ray'), ['bora-bora']);
  assert.deepEqual(where('manta_ray'), ['bora-bora']);
  assert.deepEqual(where('shark'), ['moorea', 'bora-bora']); // the kayak sandbar, then the guided one
  const hawksbill = journal().flatMap((c) => c.entries).find((e) => e.species.id === 'hawksbill_turtle')!;
  assert.equal(hawksbill.date, undefined);
  assert.ok(hawksbill.clips.every((c) => placed(c)));
  assert.equal(placed({ date: '2024-12-25', klipId: 'not-placed' }), false);
  assert.equal(legOf({ date: '2024-12-25', klipId: 'not-placed' })?.id, 'bora-bora');
});

test('reef moments and adventures: real files, an island on the page, and nothing from a friend', () => {
  const legs = journal().flatMap((c) => c.legs.map((l) => l.leg.id));
  for (const [leg, moments] of Object.entries(reefMoments)) {
    assert.ok(legs.includes(leg), `reef moments for no leg: ${leg}`);
    for (const m of moments) {
      assert.ok(existsSync(join(process.cwd(), 'public', m.video)), m.video);
      assert.ok(existsSync(join(process.cwd(), 'public', m.poster)), m.poster);
      for (const s of m.sources ?? []) assert.match(s.href, /^https:\/\//);
    }
  }
  const ids = [...Object.values(reefMoments).flat(), ...Object.values(adventures).flat()].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const a of Object.values(adventures).flat()) {
    for (const p of a.photos ?? []) assert.ok(existsSync(join(process.cwd(), 'public', p.src)), p.src);
    assert.ok(a.caption && a.body.length, a.id);
  }
  assert.deepEqual(adventures.moorea.map((a) => a.id), ['three-coconuts-pass', 'rotui']);
});

test('every entry has a caption, and every caption, note and interlude belongs to something on the page', () => {
  const anchors = journal().flatMap((c) => c.entries.map((e) => e.anchor));
  for (const a of anchors) assert.ok(captions[a]?.caption, `no caption for ${a}`);
  for (const k of Object.keys(captions)) assert.ok(anchors.includes(k), `caption for nothing: ${k}`);
  const legs = journal().flatMap((c) => c.legs.map((l) => l.leg.id));
  for (const k of [...Object.keys(legNotes), ...Object.keys(adventures)]) assert.ok(legs.includes(k), `note for no leg: ${k}`);
  const links = [...Object.values(captions), ...Object.values(legNotes), ...Object.values(adventures).flat()].flatMap((n) => n.sources ?? []);
  for (const l of links) assert.match(l.href, /^https:\/\//);
});
