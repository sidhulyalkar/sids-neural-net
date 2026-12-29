import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three/src/Three.Core.js';
import {createHabitatAnimalGeometry,habitatAnimalTransform} from '../components/world/worldHabitatFauna';
import {GeometryBatch} from '../components/world/worldGeometry';

test('habitat species have finite bounded anatomy and distinct silhouettes',()=>{
 const bounds=new Map<string,THREE.Vector3>();
 for(const kind of ['frog','chuckwalla','lizard','roadrunner'] as const){
  const g=createHabitatAnimalGeometry(kind),p=g.getAttribute('position');
  for(const key of ['position','normal','color'])assert.ok(Array.from(g.getAttribute(key).array).every(Number.isFinite));
  assert.ok(p.count/3<2500,`${kind}: ${p.count/3}`);
  assert.ok(g.boundingBox!.min.y>=-.01,`${kind}: feet below ground`);
  bounds.set(kind,g.boundingBox!.getSize(new THREE.Vector3()));g.dispose();
 }
 assert.ok(bounds.get('roadrunner')!.y>bounds.get('lizard')!.y*3);
 assert.ok(bounds.get('lizard')!.z>bounds.get('frog')!.z*1.5);
 assert.ok(bounds.get('chuckwalla')!.x>bounds.get('lizard')!.x);
});
test('baking a colored animal preserves its material colors and transforms normals',()=>{
 const source=createHabitatAnimalGeometry('frog'),before=source.getAttribute('position').array.slice();
 const batch=new GeometryBatch();batch.add(source,null,new THREE.Vector3(3,4,5),new THREE.Vector3(2,2,2),new THREE.Euler(0,.6,0));
 const baked=batch.finish();assert.deepEqual(baked.getAttribute('color').array,source.getAttribute('color').array);
 assert.deepEqual(source.getAttribute('position').array,before,'baking must not mutate shared source');
 const n=baked.getAttribute('normal');for(let i=0;i<n.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.001);
 source.dispose();baked.dispose();
});
test('terrain support transform keeps all four feet on a sloped plane at any heading and size',()=>{
 const height=(x:number,z:number)=>.4*x-.3*z+2;
 const feet=[[-.4,-.28],[.4,-.28],[-.4,.28],[.4,.28]] as const;
 for(const heading of [0,.7,2.2,4.5])for(const scale of [.86,1,1.1]){
  const t=habitatAnimalTransform(12,-9,heading,scale,height,feet);
  const matrix=new THREE.Matrix4().compose(t.position,new THREE.Quaternion().setFromEuler(t.rotation),t.scale);
  for(const [x,z] of feet){const p=new THREE.Vector3(x,0,z).applyMatrix4(matrix);assert.ok(Math.abs(p.y-height(p.x,p.z)-.005)<1e-7);}
 }
});
