import * as THREE from 'three/src/Three.Core.js';
import {ALPINE_WILDLIFE,alpineWildlifeSiteAllowed} from '@/lib/world/alpineWildlife';
import {terrainHeight,type Point} from '@/lib/world/model';
import {createAlpineSmallMammalGeometry} from './worldFaunaGeometry';
import type { CaptureTarget } from './wildlensCapture';
import {GeometryBatch} from './worldGeometry';

/** Two animal draws plus one talus draw. One 3×3 float morph texture; no collision changes. */
export function createAlpineWildlife(scene:THREE.Scene){
  const root=new THREE.Group();root.name='alpine-wildlife';root.visible=false;scene.add(root);
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96});
  const geometries:THREE.BufferGeometry[]=[],meshes:THREE.InstancedMesh[]=[];
  const captureTargets:CaptureTarget[]=[];
  let pika:THREE.InstancedMesh|null=null,pose:THREE.Mesh|null=null,lastPose=-Infinity,wasVisible=false,wasReduced=false;
  const sites=ALPINE_WILDLIFE.filter(a=>alpineWildlifeSiteAllowed(a.point));
  const dummy=new THREE.Object3D(),rocks=new GeometryBatch();
  const stone=new THREE.IcosahedronGeometry(1,0);
  // A flat-topped rock gives the small pika four stable contacts, independent
  // of the underlying hillside normal. Derive support from actual geometry.
  const perch=new THREE.CylinderGeometry(.34,.43,.30,7);
  perch.computeBoundingBox();
  const perchTop=perch.boundingBox!.max.y;
  for(const kind of ['pika','snowshoe-hare'] as const){
    const entries=sites.filter(a=>a.kind===kind),g=createAlpineSmallMammalGeometry(kind);
    geometries.push(g);
    const mesh=new THREE.InstancedMesh(g,material,entries.length);mesh.name=kind;
    if(kind==='pika') {
      pika=mesh;pose=new THREE.Mesh(g,material);
      for(let i=0;i<entries.length;i++)mesh.setMorphAt(i,pose);
      mesh.morphTexture!.needsUpdate=true;
    }
    entries.forEach((a,i)=>{
      const {x,z}=a.point,y=terrainHeight(x,z);
      dummy.position.set(x,y,z);
      // Match local surface normal: broad feet must not float across steep terrain.
      const normal=new THREE.Vector3(terrainHeight(x-.1,z)-terrainHeight(x+.1,z),.2,
        terrainHeight(x,z-.1)-terrainHeight(x,z+.1)).normalize();
      dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),kind==='pika'?new THREE.Vector3(0,1,0):normal);
      dummy.rotateY(a.heading);
      if(kind==='pika'){
        const centerY=y+.10;
        rocks.add(perch,'#7e8680',new THREE.Vector3(x,centerY,z),new THREE.Vector3(1,1,1));
        dummy.position.y=centerY+perchTop;
      }else{
        // Fit the lowest paw points after orientation, not the torso origin.
        let support=-Infinity;
        for(const side of [-1,1])for(const front of [false,true]){
          const paw=new THREE.Vector3(side*(front?.075:.15),0,front?.25:-.09).applyQuaternion(dummy.quaternion);
          support=Math.max(support,terrainHeight(x+paw.x,z+paw.z)-paw.y);
        }
        dummy.position.y=support+.005;
      }
      dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
      captureTargets.push({animalId:kind==='pika'?'american-pika':'snowshoe-hare',instanceId:a.id,mesh,index:i});
      if(kind==='pika')for(let j=1;j<5;j++){
        const angle=j*2.4,r=j===0?0:.55;
        const rx=x+Math.cos(angle)*r,rz=z+Math.sin(angle)*r;
        rocks.add(stone,j%2?'#8d9087':'#737e79',
          new THREE.Vector3(rx,Math.min(terrainHeight(rx,rz)+.10,y+.02),rz),
          new THREE.Vector3(.27,.15,.27),new THREE.Euler(0,angle,0));
      }
    });
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);meshes.push(mesh);
  }
  stone.dispose();perch.dispose();const rockGeometry=rocks.finish();geometries.push(rockGeometry);
  root.add(new THREE.Mesh(rockGeometry,material));
  return {count:sites.length,captureTargets,update(observer:Point,enabled=true,time=0,reducedMotion=false){
    root.visible=enabled&&sites.some(a=>Math.hypot(a.point.x-observer.x,a.point.z-observer.z)<65);
    let visible=root.visible;
    for(let p=root.parent;p;p=p.parent)if(!p.visible)visible=false;
    if(!visible){wasVisible=false;return;}
    const near=sites.some(a=>a.kind==='pika'&&Math.hypot(a.point.x-observer.x,a.point.z-observer.z)<18);
    const refresh=!wasVisible||wasReduced!==reducedMotion||time<lastPose;
    wasVisible=true;wasReduced=reducedMotion;
    if(!pika||!pose||(!refresh&&(reducedMotion||!near||time-lastPose<1/24)))return;
    for(let i=0;i<pika.count;i++){
      pose.morphTargetInfluences![0]=reducedMotion?0:.5+.5*Math.sin(time*2.8+i*2.1);
      pose.morphTargetInfluences![1]=reducedMotion?0:.65*Math.sin(time*.55+i*1.7);
      pika.setMorphAt(i,pose);
    }
    pika.morphTexture!.needsUpdate=true;lastPose=time;
  },dispose(){root.removeFromParent();meshes.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());material.dispose();}};
}
