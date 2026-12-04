import assert from 'node:assert/strict';
import test from 'node:test';
import { ALPINE_CAPTURE_CATALOG, ALPINE_CAPTURE_REGIONS } from '../lib/world/wildlens/alpinePilot';
import { discoveryProgress } from '../lib/world/wildlens/visitorJournal';

test('alpine progress denominator contains only the two installed species', () => {
  assert.deepEqual(ALPINE_CAPTURE_CATALOG.map(a => a.id), ['american-pika', 'snowshoe-hare']);
  const image = new Blob(['fixture'], { type: 'image/jpeg' });
  const progress = discoveryProgress([
    { id: 'one', capturedAt: 1, regionId: 'mountain', animalIds: ['american-pika', 'rainforest-frog'], image },
    { id: 'two', capturedAt: 2, regionId: 'mountain', animalIds: ['american-pika'], image },
  ], ALPINE_CAPTURE_CATALOG, ALPINE_CAPTURE_REGIONS);
  assert.equal(progress.total, 2);
  assert.equal(progress.discovered, 1);
  assert.equal(progress.regions[0].discovered, 1);
});
