import assert from 'node:assert/strict';
import test from 'node:test';
import { clampZoom, observedAnimalIds, WILDLENS_LIMITS, type WorldAnimal } from '../lib/world/wildlens/contracts';

test('lens zoom is bounded and nonfinite input resets safely', () => {
  assert.equal(clampZoom(-2), 1);
  assert.equal(clampZoom(100), 4);
  assert.equal(clampZoom(2.5), 2.5);
  assert.equal(clampZoom(NaN), 1);
  assert.equal(clampZoom(Infinity), 1);
});
test('capture observations deduplicate species, preserve order and reject unknowns', () => {
  const catalog: WorldAnimal[] = [
    { id: 'a', name: 'fixture a', regionIds: ['mountain'], evidence: { kind: 'none' } },
    { id: 'b', name: 'fixture b', regionIds: ['rainforest'], evidence: { kind: 'none' } },
  ];
  assert.deepEqual(observedAnimalIds([
    { animalId: 'b', instanceId: 'b1' }, { animalId: 'b', instanceId: 'b2' },
    { animalId: 'missing', instanceId: 'x' }, { animalId: 'a', instanceId: 'a1' },
  ], catalog), ['b', 'a']);
  assert.deepEqual(observedAnimalIds([], catalog), []);
});
test('capture observation output is bounded', () => {
  const catalog: WorldAnimal[] = Array.from({ length: 100 }, (_, i) => ({
    id: String(i), name: 'fixture', regionIds: ['mountain'], evidence: { kind: 'none' },
  }));
  const observations = catalog.map(a => ({ animalId: a.id, instanceId: a.id }));
  assert.equal(observedAnimalIds(observations, catalog).length, WILDLENS_LIMITS.maxAnimalIds);
});
