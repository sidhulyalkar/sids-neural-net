import {test} from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three/src/Three.Core.js";
import {createNativeScooterRig,createNativeScooterRigPool} from "../components/world/scooter/nativeRig";
import {createJetSkiDock} from "../components/world/worldJetSkiDock";
import {JET_SKI_PIER,jetSkiPierHeight} from "../lib/world/jetSkiPier";
test("pier planks and pilings share one draw with original support heights",()=>{
 const scene=new THREE.Scene(),dock=createJetSkiDock(scene);
 const pooled=dock.root.getObjectByName("pier-planks-and-pilings");
 assert.ok(pooled instanceof THREE.InstancedMesh);
 const matrix=new THREE.Matrix4(),pos=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();
 let index=0;
 for(let x=JET_SKI_PIER.landX+.48;x<JET_SKI_PIER.endX;x+=.94){
  const top=jetSkiPierHeight({x,z:JET_SKI_PIER.centerZ});if(top===null)continue;
  pooled.getMatrixAt(index++,matrix);matrix.decompose(pos,rotation,scale);
  assert.ok(Math.abs(pos.x-x)<1e-5&&Math.abs(pos.y+scale.y/2-top)<1e-5);
  assert.ok(Math.abs(scale.x-.88)<1e-5&&Math.abs(scale.z-5.35)<1e-5);
 }
 assert.equal(pooled.count,index+6);
 dock.root.traverse(o=>{if(o instanceof THREE.Mesh){if(o instanceof THREE.InstancedMesh)o.dispose();o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});
});

test("native scooter batches rigid parts without dropping any modeled components",()=>{
 const scene=new THREE.Scene(),rig=createNativeScooterRig(scene);
 try{
  let submissions=0,parts=0,batches=0;
  rig.root.traverse(o=>{if(o instanceof THREE.Mesh){submissions++;parts+=o instanceof THREE.InstancedMesh?o.count:1;if(o instanceof THREE.InstancedMesh)batches++;}});
  assert.equal(parts,33);assert.equal(submissions,25);assert.equal(batches,6);
 }finally{rig.dispose();}
 assert.equal(scene.children.length,0);
});

test("native scooter visual pool creates once, detaches on exit, and disposes exactly once",()=>{
 const scene=new THREE.Scene(),pool=createNativeScooterRigPool(scene);
 assert.deepEqual(pool.stats,{allocations:0,resident:0,active:0});
 const rig=pool.acquire(),geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();
 rig.root.traverse(o=>{if(o instanceof THREE.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
 let disposals=0;for(const g of geometries)g.addEventListener("dispose",()=>disposals++);for(const m of materials)m.addEventListener("dispose",()=>disposals++);
 for(let i=0;i<20;i++){
  pool.release();pool.release();assert.equal(scene.children.length,0);assert.deepEqual(pool.stats,{allocations:1,resident:1,active:0});
  assert.equal(pool.acquire(),rig);assert.equal(pool.acquire(),rig);assert.equal(scene.children.length,1);
  assert.equal(disposals,0);
 }
 pool.release();pool.dispose();pool.dispose();
 assert.equal(scene.children.length,0);assert.equal(disposals,geometries.size+materials.size);
 assert.deepEqual(pool.stats,{allocations:1,resident:0,active:0});assert.throws(()=>pool.acquire(),/disposed/);
});
