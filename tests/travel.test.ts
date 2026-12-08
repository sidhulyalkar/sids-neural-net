import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import {
  allChapters,
  allTrips,
  chapterFor,
  chapters,
  dayTrips,
  findPage,
  globePins,
  neighbours,
  tripFor,
  trips,
} from '../src/data/travel';
import { animalsOf, storyFor } from '../components/travel/places';

const iso = /^\d{4}-\d{2}-\d{2}$/;
const pub = (src: string) => join(process.cwd(), 'public', src);

function webpChunks(bytes: Buffer): string[] {
  const names: string[] = [];
  for (let at = 12; at + 8 <= bytes.length; ) {
    names.push(bytes.subarray(at, at + 4).toString('latin1'));
    const size = bytes.readUInt32LE(at + 4);
    at += 8 + size + (size % 2);
  }
  return names;
}

test('ids are unique across trips, chapters and day trips', () => {
  const ids = [...trips, ...chapters, ...dayTrips].map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('dates are ISO and ranges run forwards', () => {
  for (const t of [...trips, ...chapters]) {
    assert.match(t.from, iso, t.id);
    if (t.to) {
      assert.match(t.to, iso, t.id);
      assert.ok(t.to >= t.from, t.id);
    }
    for (const e of 'timeline' in t ? t.timeline : []) {
      assert.match(e.date, iso, t.id);
      assert.ok(e.date >= t.from && e.date <= (t.to ?? t.from), `${t.id} ${e.date}`);
    }
  }
  for (const d of dayTrips) for (const date of d.dates) assert.match(date, iso, d.id);
});

test('trips do not overlap each other', () => {
  const list = allTrips();
  for (let i = 1; i < list.length; i++) {
    assert.ok(list[i].from > (list[i - 1].to ?? list[i - 1].from), `${list[i - 1].id} / ${list[i].id}`);
  }
});

test('chapters run in order without overlapping', () => {
  const list = allChapters();
  for (let i = 1; i < list.length; i++) assert.ok(list[i].from > (list[i - 1].to ?? '9999'), list[i].id);
});

test('every day trip belongs to a chapter and sits inside its dates, or is a revisit', () => {
  for (const d of dayTrips) {
    const c = chapters.find((x) => x.id === d.chapter);
    assert.ok(c, d.id);
    assert.ok(d.dates.some((date) => chapterFor(date)?.id === d.chapter), d.id);
  }
});

test('pins are valid coordinates and link to pages that exist', () => {
  const pins = globePins();
  assert.ok(pins.length >= trips.length + chapters.length + dayTrips.length);
  for (const p of pins) {
    assert.ok(Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180, p.id);
    const id = p.href.replace('/travel/', '').split('#')[0];
    assert.ok(findPage(id), p.href);
  }
});

test('travel photos exist, carry no EXIF or XMP, and have thumbnails', () => {
  for (const page of [...trips, ...chapters]) {
    for (const ph of page.photos) {
      assert.match(ph.date, iso, ph.src);
      assert.ok(ph.alt.length > 10, ph.src);
      for (const f of [ph.src, ph.thumb]) {
        assert.ok(existsSync(pub(f)), f);
        const chunks = webpChunks(readFileSync(pub(f)));
        assert.ok(!chunks.includes('EXIF') && !chunks.includes('XMP '), f);
      }
      assert.ok(ph.date >= page.from && ph.date <= (page.to ?? '9999'), `${page.id} ${ph.src}`);
    }
  }
});

test('the San Diego journal names no medical condition', () => {
  const sd = chapters.find((c) => c.id === 'san-diego-years');
  assert.ok(sd?.journal && sd.journal.paragraphs.length >= 3);
  const text = sd.journal.paragraphs.join(' ').toLowerCase();
  for (const w of ['diagnos', 'disease', 'disorder', 'syndrome', 'illness', 'chronic', 'medication', 'surgery', 'hospital']) {
    assert.ok(!text.includes(w), w);
  }
});

test('lookups: trip and chapter for a date, neighbours, stories and animals', () => {
  assert.equal(tripFor('2023-12-24')?.id, 'costa-rica-2023');
  assert.equal(chapterFor('2018-04-28')?.id, 'san-diego-years');
  assert.equal(storyFor('2023-12-24')?.id, 'costa-rica-2023');
  const n = neighbours('costa-rica-2023');
  assert.ok(n.prev && n.next);
  assert.ok(animalsOf(findPage('costa-rica-2023')!).length > 0);
});

test('trips with marine footage link to their chapter of the marine journal, and every journal link lands', async () => {
  const { journal } = await import('../src/data/marineEncounters');
  const { adventures, reefMoments } = await import('../src/data/marineJournal');
  const { trips } = await import('../src/data/travel');
  const chapters = journal();
  const anchors = new Set([
    ...chapters.map((c) => c.trip.id),
    ...chapters.flatMap((c) => c.legs.map((l) => l.leg.id)),
    ...chapters.flatMap((c) => c.entries.map((e) => e.anchor)),
    ...Object.values(adventures).flat().map((a) => a.id),
    ...Object.values(reefMoments).flat().map((m) => m.id),
  ]);
  for (const t of trips.filter((x) => x.marine)) assert.ok(anchors.has(t.id), `${t.id} has no marine chapter`);
  for (const t of trips)
    for (const e of t.timeline)
      if (e.href?.startsWith('/photography/marine#')) assert.ok(anchors.has(e.href.split('#')[1]), `${t.id}: ${e.href}`);
  const fp = trips.find((x) => x.id === 'french-polynesia-2024')!;
  assert.deepEqual(fp.stops.map((s) => s.name), ['Papeete', 'Moʻorea', 'Bora Bora', 'Tahiti']);
});
