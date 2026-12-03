import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { wildAnimals, wildPhotoCount } from '../src/data/wildAnimals';
import { journal, marineSpecies } from '../src/data/marineEncounters';
import { trips } from '../src/data/travel';
import { archiveManifest, archiveAnimalById, archiveAnimalsByPhotoId, missingArchiveIds, missingHabitatIds } from '../lib/world/wildlens/archive';

test('every source animal is covered exactly once, with original confidence and photos', () => {
  assert.deepEqual(archiveManifest.animals.map(a => a.id).sort(), wildAnimals.map(a => a.id).sort());
  for (const source of wildAnimals) {
    const a = archiveAnimalById(source.id);
    assert.ok(a, source.id);
    assert.equal(a.confidence, source.confidence);
    assert.equal(a.scientificName, source.scientificName);
    assert.equal(a.commonName, source.commonName);
    assert.equal(a.group, source.group);
    assert.deepEqual(a.photos.map(p => p.src), source.photos.map(p => p.src));
    assert.equal(a.archiveHref, '/photography/wild#' + source.id);
    for (const p of a.photos) {
      assert.ok(existsSync(join(process.cwd(), 'public', p.src)));
      assert.ok(existsSync(join(process.cwd(), 'public', p.thumb)));
      assert.equal(p.id, p.src.slice(6, -5));
    }
  }
  assert.equal(archiveManifest.stats.uniquePhotos, wildPhotoCount());
});

test('unknown IDs are absent and missing coverage is explicit', () => {
  assert.equal(archiveAnimalById('not-in-archive'), undefined);
  assert.deepEqual(missingArchiveIds(['not-in-archive', 'not-in-archive', wildAnimals[0].id]), ['not-in-archive']);
  assert.equal(missingArchiveIds(wildAnimals.map(a => a.id)).length, 0);
  assert.equal(missingHabitatIds().length, archiveManifest.stats.habitatMissing);
  assert.ok(missingHabitatIds().length > 0);
  for (const a of archiveManifest.animals) if (a.habitat) assert.equal(a.habitat.verifiedWorldPlacement, false);
});

test('shared photos retain all animal associations', () => {
  for (const a of archiveManifest.animals) for (const p of a.photos) {
    const expected = wildAnimals.filter(source => source.photos.some(photo => photo.src === p.src)).map(source => source.id).sort();
    assert.deepEqual(archiveAnimalsByPhotoId(p.id).map(animal => animal.id).sort(), expected);
  }
  assert.deepEqual(archiveAnimalsByPhotoId('not-in-archive'), []);
});

test('marine links are explicit and target public journal anchors only', () => {
  const anchors = new Set(journal().flatMap(chapter => chapter.entries.map(entry => entry.anchor)));
  const ids = new Set(marineSpecies.map(s => s.id));
  for (const source of wildAnimals) {
    const a = archiveAnimalById(source.id)!;
    assert.equal(a.marine?.id, source.filmedAs);
    if (!a.marine) continue;
    assert.ok(ids.has(a.marine.id));
    assert.equal(a.marine.href, anchors.has(a.marine.id) ? '/photography/marine#' + a.marine.id : null);
  }
});

test('travel links refer only to trips with matching dates, not home chapters', () => {
  for (const source of wildAnimals) for (const link of archiveAnimalById(source.id)!.travel) {
    const trip = trips.find(t => t.id === link.id);
    assert.ok(trip);
    assert.equal(trip.kind, 'trip');
    assert.equal(link.status, trip.status);
    assert.equal(link.href, '/travel/' + trip.id);
    assert.ok(source.place);
    assert.ok(source.photos.some(p => p.date >= trip.from && p.date <= (trip.to ?? trip.from)));
  }
});

test('manifest excludes raw metadata and residence links', () => {
  for (const a of archiveManifest.animals) {
    assert.deepEqual(Object.keys(a).sort(), ['archiveHref','commonName','confidence','group','habitat','id','marine','photos','scientificName','travel'].sort());
    for (const p of a.photos) assert.deepEqual(Object.keys(p).sort(), ['height','id','src','thumb','width']);
  }
});
