import test from 'node:test';
import assert from 'node:assert/strict';
import {recordingProvenance} from '../lib/twin/recordingProvenance';
import {assertComparable,type SessionSequence} from '../lib/twin/crossSession';
test('source hashes reject duplicated original recordings and mixed legacy inputs',()=>{
 const a='a'.repeat(64),b='b'.repeat(64),c='c'.repeat(64);
 assert.equal(recordingProvenance([{sourceSha256:a},{sourceSha256:b},{sourceSha256:c}]),'source-tracked');
 assert.equal(recordingProvenance([{},{}]),'legacy-unverified');
 assert.throws(()=>recordingProvenance([{sourceSha256:a},{sourceSha256:a}]));
 assert.throws(()=>recordingProvenance([{sourceSha256:a},{}]));
 assert.throws(()=>recordingProvenance([{sourceSha256:'not-a-hash'}]));
 const recordings=[a,b,a].map((sourceSha256,i):SessionSequence=>({sessionId:'session-'+i,artifactId:'clip-'+i,modelVersion:'mp-v2',coordinateFrame:'hip-relative-m',evidence:'model-estimate',sourceSha256,frames:[{offsetMs:0,joints:{}}]}));
 assert.throws(()=>assertComparable(recordings),/same original video/);
});
