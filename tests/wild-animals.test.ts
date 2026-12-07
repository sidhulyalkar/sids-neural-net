import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { marineSpecies } from '../src/data/marineEncounters';
import { animalsIn, monthYear, shoreStills, wildAnimals, wildGroups, wildPhotoCount } from '../src/data/wildAnimals';
import { isTaxonItalic, viewerList } from '../components/wild/items';

/** The RIFF chunk names in a WebP file: EXIF and XMP chunks are where location data would live. */
function webpChunks(bytes: Buffer): string[] {
  const names: string[] = [];
  for (let at = 12; at + 8 <= bytes.length; ) {
    names.push(bytes.subarray(at, at + 4).toString('latin1'));
    const size = bytes.readUInt32LE(at + 4);
    at += 8 + size + (size % 2);
  }
  return names;
}

test('every animal has a unique id, a group that exists and at least one photo', () => {
  const ids = wildAnimals.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  const groups = new Set(wildGroups.map((g) => g.id));
  for (const a of wildAnimals) {
    assert.ok(groups.has(a.group), a.id);
    assert.ok(a.commonName && a.scientificName, a.id);
    assert.ok(a.photos.length > 0, a.id);
  }
  assert.equal(
    wildGroups.reduce((n, g) => n + animalsIn(g.id).length, 0),
    wildAnimals.length,
  );
});

test('every photo file exists, has alt text and a real date, and carries no location metadata', () => {
  for (const a of wildAnimals) {
    for (const p of a.photos) {
      for (const file of [p.src, p.thumb]) {
        assert.ok(file.startsWith('/wild/'), file);
        const path = join(process.cwd(), 'public', file);
        assert.ok(existsSync(path), file);
        const bytes = readFileSync(path);
        assert.equal(bytes.subarray(8, 12).toString('latin1'), 'WEBP', file);
        assert.deepEqual(webpChunks(bytes).filter((c) => c === 'EXIF' || c === 'XMP '), [], `${file} has metadata`);
      }
      assert.ok(p.alt.length > 10, `${a.id} alt`);
      assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(p.width > 0 && p.height > 0);
    }
  }
});

test('every photo has an entry in the originals manifest, and every entry a photo', () => {
  const manifest = JSON.parse(readFileSync(join(process.cwd(), 'scripts', 'wild-originals.json'), 'utf8')) as Record<
    string,
    { original: string; width: number; height: number; kind: string }
  >;
  const slugs = new Set(wildAnimals.flatMap((a) => a.photos.map((p) => p.src.replace(/^\/wild\/|\.webp$/g, ''))));
  assert.deepEqual([...slugs].sort(), Object.keys(manifest).sort());
  for (const [slug, entry] of Object.entries(manifest)) {
    assert.match(entry.original, /\.(heic|jpe?g|png|mov)$/i, slug);
    assert.ok(entry.width > 0 && entry.height > 0, slug);
  }
});

test('places are regions, never a street, town or park inside a home area', () => {
  for (const a of wildAnimals) {
    if (!a.place) continue;
    assert.ok(a.place.length <= 32, `${a.id}: ${a.place}`);
    assert.doesNotMatch(a.place, /\d/, `${a.id}: ${a.place}`);
  }
});

test('a group-level identification names a group, not a species', () => {
  for (const a of wildAnimals) {
    const words = a.scientificName.split(' ').length;
    if (a.confidence === 'group') assert.equal(words, 1, `${a.id} names a species but is marked group`);
    else assert.ok(words >= 2, `${a.id} is marked ${a.confidence} but names only ${a.scientificName}`);
  }
});

test('the marine page shows every pick, supporting shot and honourable mention, in order', () => {
  assert.deepEqual(
    shoreStills('pick').map((a) => a.id),
    [
      'giant-green-anemone',
      'octopus',
      'ochre-sea-star',
      'sea-lemon',
      'opalescent-nudibranch',
      'sally-lightfoot-crab',
      'humpback-whale',
      'blue-whale',
    ],
  );
  assert.equal(shoreStills('support').length, 7);
  assert.deepEqual(
    shoreStills('mention').map((a) => a.id),
    ['black-oystercatcher', 'by-the-wind-sailor', 'brittle-star', 'california-mussel'],
  );
  const sailor = wildAnimals.find((a) => a.id === 'by-the-wind-sailor');
  assert.equal(sailor?.scientificName, 'Velella velella');
});

test('the whales are told apart: the humpback stills are not labelled blue whale', () => {
  const blue = wildAnimals.find((a) => a.id === 'blue-whale')!;
  const humpback = wildAnimals.find((a) => a.id === 'humpback-whale')!;
  assert.ok(blue.photos.every((p) => p.src.includes('blue-whale')));
  assert.ok(humpback.photos.every((p) => p.src.includes('humpback')));
  assert.equal(humpback.filmedAs, 'humpback_whale');
});

test('a filmed animal links to a marine species that exists', () => {
  const marine = new Set(marineSpecies.map((s) => s.id));
  for (const a of wildAnimals.filter((x) => x.filmedAs)) assert.ok(marine.has(a.filmedAs!), a.id);
});

test('the viewer lists a photo shared by two animals under each, titled correctly', () => {
  const slug = wildAnimals.find((a) => a.id === 'banana-slug')!;
  const millipede = wildAnimals.find((a) => a.id === 'yellow-spotted-millipede')!;
  const { items, indexOf } = viewerList([slug, millipede]);
  assert.equal(items.length, 3);
  assert.equal(items[indexOf(millipede, millipede.photos[0])].title, 'Yellow-spotted millipede');
  assert.equal(wildPhotoCount(), new Set(wildAnimals.flatMap((a) => a.photos.map((p) => p.src))).size);
});

test('helpers format dates and taxon names', () => {
  assert.equal(monthYear('2024-12-15'), 'Dec 2024');
  assert.ok(isTaxonItalic('Pisaster ochraceus'));
  assert.ok(isTaxonItalic('Trachemys scripta elegans'));
  assert.ok(isTaxonItalic('Neotamias'));
  for (const name of ['Dendrobatidae', 'Arctiinae', 'Aeolidida', 'Ophiuroidea', 'Polyplacophora']) assert.ok(!isTaxonItalic(name), name);
});
