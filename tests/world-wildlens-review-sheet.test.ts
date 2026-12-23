import assert from 'node:assert/strict';
import test from 'node:test';
import { validateReviewManifest, renderReviewSheet } from '../scripts/wildlens-review-sheet.mjs';
const sha = 'a'.repeat(40);
const fixture = {schemaVersion:1,candidateSha:sha,animals:[{archiveId:'american-pika',worldId:'american-pika',views:{front:'pika/front.png'}}]};
const ids = ['american-pika'];
test('review manifest accepts a partial record without claiming completion', () => {
  assert.deepEqual(validateReviewManifest(fixture, ids), []);
  const html = renderReviewSheet(fixture, () => ({uri:'data:image/png;base64,AAAA',width:1,height:1}), {'american-pika':'<pika>'});
  assert.match(html, /&lt;pika&gt;/);
  assert.doesNotMatch(html, /<pika>/);
  assert.match(html, /Not supplied/);
  assert.match(html, /Views: 1\/7/);
});
test('review rejects duplicate animal, duplicate view image and unsafe paths', () => {
  const a = fixture.animals[0];
  assert.ok(validateReviewManifest({...fixture,animals:[a,a]},ids).some(e => e.includes('duplicate animal')));
  assert.ok(validateReviewManifest({...fixture,animals:[{...a,views:{front:'pika/front.png',side:'pika/front.png'}}]},ids).some(e => e.includes('reused screenshot')));
  for (const path of ['../private.png','/absolute.png','https://example.com/image.png','pika/../secret.png']) {
    assert.ok(validateReviewManifest({...fixture,animals:[{...a,views:{front:path}}]},ids).some(e => e.includes('unsafe PNG path')));
  }
});
test('review rejects invalid exact SHA and non-image payload', () => {
  assert.deepEqual(validateReviewManifest({...fixture,candidateSha:'latest'},ids), ['invalid review manifest']);
  assert.throws(() => renderReviewSheet(fixture, () => ({uri:'javascript:bad',width:1,height:1}),{}), /invalid PNG payload/);
});
