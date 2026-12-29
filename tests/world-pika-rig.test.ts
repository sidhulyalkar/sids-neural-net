import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {createPikaGeometry} from '../components/world/worldPikaGeometry';
import {createAlpineWildlife} from '../components/world/worldAlpineWildlife';

test('pika signed morph extremes retain finite anatomy and fixed soles inside bounds',()=>{
 const g=createPikaGeometry(),p=g.getAttribute('position'),v=new THREE.Vector3();
 for(const breath of [0,1])for(const turn of [-1,1])for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  for(const [j,weight] of [breath,turn].entries())v.addScaledVector(new THREE.Vector3().fromBufferAttribute(g.morphAttributes.position![j],i),weight);
  assert.ok(v.toArray().every(Number.isFinite));
  assert.ok(g.boundingSphere!.containsPoint(v));
  if(p.getY(i)<.065)assert.ok(Math.abs(v.y-p.getY(i))<1e-8,'paw support must not breathe or turn');
 }
 assert.ok(p.count/3<2200);g.dispose();
});
test('pika initializes all instance morphs and bounds hidden/reduced-motion work',()=>{
 const scene=new THREE.Scene(),wildlife=createAlpineWildlife(scene);
 const mesh=scene.getObjectByName('pika') as THREE.InstancedMesh;
 assert.equal(mesh.morphTexture!.image.width,3);assert.equal(mesh.morphTexture!.image.height,3);
 const texture=mesh.morphTexture!,version=()=>texture.version;
 wildlife.update({x:17,z:-70},true,1,false);const active=version();
 wildlife.update({x:17,z:-70},true,1.001,false);assert.equal(version(),active);
 wildlife.update({x:17,z:-70},false,2,false);assert.equal(version(),active);
 wildlife.update({x:17,z:-70},true,2,true);assert.ok(version()>active);
 const frozen=version();wildlife.update({x:17,z:-70},true,3,true);assert.equal(version(),frozen);
 const data=texture.image.data as Float32Array;
 for(let i=0;i<3;i++)assert.deepEqual(Array.from(data.slice(i*3,i*3+3)),[1,0,0]);
 let disposed=0;texture.addEventListener('dispose',()=>disposed++);wildlife.dispose();assert.equal(disposed,1);
});
