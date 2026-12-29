import assert from 'node:assert/strict';
import test from 'node:test';
import { wildAnimals } from '../src/data/wildAnimals';
import { REGIONS } from '../lib/world/model';
import manifest from '../docs/world/wildlens/encounter-plan.json';
import { auditEncounterPlan, auditReadiness } from '../scripts/wildlens-qualification.mjs';

const regions = REGIONS.map(r => r.id);
const plans = manifest.plans;
const sha = manifest.sourceArchiveSha;
const proof = { sha, artifact: 'fixtures/review.png' };
const full = { archiveId: wildAnimals[0].id, proofs: { geometry: proof, placement: proof, registration: proof, evidence: proof, browser: proof } };

test('encounter proposals cover the live archive exactly, with valid regions and no private fields', () => {
  const result = auditEncounterPlan(wildAnimals, plans, regions);
  assert.deepEqual(result.errors, []);
  assert.equal(result.planned, wildAnimals.length);
  assert.equal(result.uniquePhotos, new Set(wildAnimals.flatMap(a => a.photos.map(p => p.src))).size);
});
test('missing, duplicate and unknown proposals are rejected', () => {
  assert.ok(auditEncounterPlan(wildAnimals, plans.slice(1), regions).errors.some(e => e.startsWith('missing plan')));
  assert.ok(auditEncounterPlan(wildAnimals, [...plans, plans[0]], regions).errors.some(e => e.startsWith('duplicate plan')));
  assert.ok(auditEncounterPlan(wildAnimals, [{ ...plans[0], archiveId: 'invented' }, ...plans.slice(1)], regions).errors.some(e => e.startsWith('unknown archive')));
});
test('unrecognized region, empty cues and private fields fail validation', () => {
  const result = auditEncounterPlan(wildAnimals, [{ ...plans[0], regionId: 'invented', visualCue: '', coordinates: [0, 0] }, ...plans.slice(1)], regions);
  assert.ok(result.errors.some(e => e.startsWith('unknown region')));
  assert.ok(result.errors.some(e => e.startsWith('missing visualCue')));
  assert.ok(result.errors.some(e => e.startsWith('unexpected field')));
});
test('planning and absent evidence never imply implementation', () => {
  const result = auditReadiness(wildAnimals, [], sha);
  assert.deepEqual(result.errors, []);
  assert.equal(result.complete.length, 0);
  assert.equal(result.unqualified.length, wildAnimals.length);
});
test('valid ordered exact-head evidence qualifies one entry, stale evidence does not', () => {
  assert.equal(auditReadiness(wildAnimals, [full], sha).complete.length, 1);
  const stale = auditReadiness(wildAnimals, [full], '0'.repeat(40));
  assert.equal(stale.complete.length, 0);
  assert.equal(stale.errors.length, 5);
});
test('skipped stages, unknown IDs and duplicate readiness records are rejected', () => {
  assert.ok(auditReadiness(wildAnimals, [{ archiveId: full.archiveId, proofs: { browser: proof } }], sha).errors.some(e => e.startsWith('noncontiguous')));
  assert.ok(auditReadiness(wildAnimals, [{ archiveId: 'invented', proofs: {} }], sha).errors.some(e => e.startsWith('unknown readiness')));
  assert.ok(auditReadiness(wildAnimals, [full, full], sha).errors.some(e => e.startsWith('duplicate readiness')));
});

test('malformed and invalid readiness never inflate completion counts', () => {
  assert.equal(auditReadiness(wildAnimals, [full, full], sha).complete.length, 0);
  assert.equal(auditReadiness(wildAnimals, [{ ...full, proofs: { ...full.proofs, unknown: proof } }], sha).complete.length, 0);
  assert.equal(auditReadiness(wildAnimals, null, sha).errors.length, 1);
  assert.equal(auditReadiness(wildAnimals, [null], sha).errors.length, 1);
  assert.equal(auditReadiness(wildAnimals, [{ archiveId: full.archiveId, proofs: [] }], sha).errors.length, 1);
});
