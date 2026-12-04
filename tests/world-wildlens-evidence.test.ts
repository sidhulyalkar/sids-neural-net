import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { wildAnimals, wildPhotoCount } from '../src/data/wildAnimals';
import { journal } from '../src/data/marineEncounters';
import { buildArchive, createArchiveIndex } from '../lib/world/wildlens/archive';
import { WILDLENS_PILOT_CATALOG } from '../lib/world/wildlens/pilotCatalog';
import { WILDLENS_LIMITS } from '../lib/world/wildlens/contracts';
import { JOURNAL_LIMITS } from '../lib/world/wildlens/visitorJournal';

test('archive is deterministic and covers the live photographic source without private fields', () => {
  const manifest = buildArchive();
  assert.deepEqual(manifest, buildArchive());
  assert.equal(manifest.animals.length, wildAnimals.length);
  const index = createArchiveIndex(manifest);
  assert.deepEqual(index.missing(wildAnimals.map(a => a.id)), []);
  assert.equal(new Set(manifest.animals.map(a => a.id)).size, wildAnimals.length);
  assert.equal(new Set(manifest.animals.flatMap(a => a.photos.map(p => p.src))).size, wildPhotoCount());
  for (const source of wildAnimals) {
    const a = index.animal(source.id)!;
    assert.equal(a.confidence, source.confidence);
    assert.deepEqual(a.photos.map(p => p.src), source.photos.map(p => p.src));
    assert.deepEqual(Object.keys(a).sort(), ['archiveHref','commonName','confidence','group','habitat','id','marine','photos','scientificName'].sort());
    for (const photo of a.photos) {
      assert.deepEqual(Object.keys(photo).sort(), ['height','id','src','thumb','width']);
      assert.ok(existsSync(join(process.cwd(), 'public', photo.src)));
      assert.ok(existsSync(join(process.cwd(), 'public', photo.thumb)));
      assert.ok(index.photo(photo.id).some(match => match.id === a.id));
    }
  }
  assert.deepEqual(index.missing(['not-in-archive']), ['not-in-archive']);
  assert.deepEqual(index.photo('not-in-archive'), []);
  assert.equal(manifest.travelStatus, 'not-integrated');
});
test('marine evidence uses existing public anchors and preserves unavailable references', () => {
  const manifest = buildArchive();
  const anchors = new Set(journal().flatMap(c => c.entries.map(e => e.anchor)));
  for (const entry of manifest.marine) assert.ok(anchors.has(entry.id));
  for (const a of manifest.animals) if (a.marine) {
    assert.equal(a.marine.href, anchors.has(a.marine.id) ? '/photography/marine#' + a.marine.id : null);
  }
});
test('pilot evidence matches source confidence and never promotes unidentified frog or ray to a species match', () => {
  const index = createArchiveIndex();
  assert.equal(new Set(WILDLENS_PILOT_CATALOG.map(a => a.id)).size, WILDLENS_PILOT_CATALOG.length);
  for (const a of WILDLENS_PILOT_CATALOG) {
    if (a.evidence.kind === 'photo') assert.equal(index.animal(a.evidence.archiveId)?.confidence, a.evidence.confidence);
    if (a.evidence.kind === 'marine') { assert.ok(index.marine(a.evidence.marineId)); assert.equal(a.evidence.relationship, 'group'); }
  }
  assert.equal(WILDLENS_PILOT_CATALOG.find(a => a.id === 'rainforest-frog')?.evidence.kind, 'none');
});
test('journal defaults agree with the capture contract', () => {
  assert.deepEqual(JOURNAL_LIMITS, { count: WILDLENS_LIMITS.maxCaptures, bytes: WILDLENS_LIMITS.maxJournalBytes, imageBytes: WILDLENS_LIMITS.maxImageBytes });
});
