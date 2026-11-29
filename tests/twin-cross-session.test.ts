import test from 'node:test';
import assert from 'node:assert/strict';
import {referencePose,type Vec3} from '../lib/twin/body';
import {assertComparable,fitGeometry,poseVector,posePoints,crossSessionNeighbors,type SessionSequence} from '../lib/twin/crossSession';
function session(id:string,scale=1,count=20):SessionSequence{
 return {sessionId:id,artifactId:'artifact-'+id,modelVersion:'demo-v1',coordinateFrame:'reference-units',evidence:'illustrative',frames:Array.from({length:count},(_,i)=>{
  const p=referencePose(i/(count-1),0);
  const joints=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v.map(n=>n*scale) as Vec3]));
  return {offsetMs:i*50,joints};
 })};
}
test('session-balanced fit excludes heldout and does not weight long clips more heavily',()=>{
 const a=session('a',1,20),b=session('b',2,200),c=session('c',3,20);
 const result=fitGeometry([a,b,c]),row=result.find(x=>x.id==='left-thigh')!;
 assert.ok(Math.abs(row.fitted!-.825)<1e-10);
 assert.ok(Math.abs(row.heldout!-1.65)<1e-10);
 assert.ok(Math.abs(row.relativeResidual!-1)<1e-10);
 assert.equal(fitGeometry([a,b,session('c',4)])[0].fitted,result[0].fitted);
});
test('comparison refuses incompatible or duplicate source metadata',()=>{
 const a=session('a'),b=session('b'),c=session('c');
 assert.throws(()=>assertComparable([a,b,a]));
 assert.throws(()=>assertComparable([a,b,{...c,modelVersion:'different'}]));
 assert.throws(()=>assertComparable([a,b,{...c,evidence:'model-estimate'}]));
 assert.throws(()=>assertComparable([a,b,{...c,coordinateFrame:'hip-relative-m'}]));
});
test('pose vector invariant to uniform scale and translation; no missing joints imputed',()=>{
 const p=referencePose(.4,0);
 const translated=Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v.map(n=>n*2+3) as Vec3]));
 const x=poseVector(p)!,y=poseVector(translated)!;
 assert.ok(x.every((n,i)=>Math.abs(n-y[i])<1e-12));
 assert.equal(poseVector({...p,leftKnee:null}),null);
});
test('query retrieval uses training recordings only and refuses fabricated queries',()=>{
 const data=[session('a'),session('b'),session('c')],q=posePoints(data[2])[5];
 const result=crossSessionNeighbors(data,q);
 assert.equal(result.length,5);assert.ok(result.every(x=>x.point.sessionId!=='c'));
 assert.ok(result[0].distance<1e-12);
 assert.throws(()=>crossSessionNeighbors(data,{...q,offsetMs:999999}));
 assert.ok(posePoints(session('d',1,6000)).length<=300);
});
test('unavailable segments abstain',()=>{
 const missing=session('b');
 const data=[session('a'),{...missing,frames:missing.frames.map(f=>({...f,joints:{}}))},session('c')];
 assert.ok(fitGeometry(data).every(x=>x.fitted===null&&x.relativeResidual===null));
});
