import * as THREE from "three/src/Three.Core.js";
import {LISTENING_POSTER,type WallSlot} from "@/lib/world/cliffBunkers";
import {lineupPosterSrc} from "@/lib/world/lineupPosters";

/**
 * Auditory Cortex: the thirteen yearly flyers from /lineups, pasted as boards on
 * the Listening Room walls. Each poster is its own clickable mesh (discovery
 * "lineup-poster:<year>"); frames, shadows and tape are batched. Images load
 * independently, so one missing file leaves a dark board, not a gap.
 */
export function createLineupPosterWall(parent:THREE.Object3D,slots:readonly WallSlot[],mobile:boolean,
 onReady?:(loaded:number)=>void){
 const W=LISTENING_POSTER;
 const yearOf=(slot:WallSlot)=>Number(slot.id.slice("lineup-poster:".length));
 const root=new THREE.Group();root.name="listening-room-auditory-cortex-posters";
 const geometries:THREE.BufferGeometry[]=[],materials:THREE.Material[]=[],textures:THREE.Texture[]=[];
 const targets:THREE.Mesh[]=[];
 const entries:{slot:WallSlot;roll:number;material:THREE.MeshStandardMaterial;mesh:THREE.Mesh}[]=[];
 let highlighted:string|null=null;
 const loader=new THREE.TextureLoader();
 let alive=true,loaded=0;

 const posterGeo=new THREE.PlaneGeometry(W.width,W.height);
 const boardGeo=new THREE.BoxGeometry(W.width+.05,W.height+.05,.022);
 const shadowGeo=new THREE.PlaneGeometry(W.width+.4,W.height+.4);
 const tapeGeo=new THREE.PlaneGeometry(.16,.055);
 geometries.push(posterGeo,boardGeo,shadowGeo,tapeGeo);

 const board=new THREE.MeshStandardMaterial({color:"#141419",roughness:.92,metalness:0});
 const shadowCanvas=document.createElement("canvas");shadowCanvas.width=shadowCanvas.height=64;
 const sc=shadowCanvas.getContext("2d");
 if(sc){
  const g=sc.createRadialGradient(32,32,10,32,32,32);
  g.addColorStop(0,"rgba(0,0,0,.55)");g.addColorStop(1,"rgba(0,0,0,0)");
  sc.fillStyle=g;sc.fillRect(0,0,64,64);
 }
 const shadowTex=new THREE.CanvasTexture(shadowCanvas);textures.push(shadowTex);
 const shadow=new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
 const tape=new THREE.MeshStandardMaterial({color:"#e9e2cf",roughness:.7,transparent:true,opacity:.82});
 materials.push(board,shadow,tape);

 const boardTransforms:THREE.Matrix4[]=[],shadowTransforms:THREE.Matrix4[]=[],tapeTransforms:THREE.Matrix4[]=[];
 const place=(slot:WallSlot,out:number,dx=0,dy=0,roll=0,scale=1)=>{
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,slot.yaw,roll));
  const right=new THREE.Vector3(1,0,0).applyQuaternion(q);
  const p=new THREE.Vector3(slot.centre.x,slot.centre.y,slot.centre.z)
   .addScaledVector(new THREE.Vector3(slot.normal.x,0,slot.normal.z),out)
   .addScaledVector(right,dx).add(new THREE.Vector3(0,dy,0));
  return new THREE.Matrix4().compose(p,q,new THREE.Vector3(scale,scale,scale));
 };

 slots.forEach((slot,i)=>{
  // A hair of hand-pasted wobble, deterministic per year.
  const year=yearOf(slot);
  const roll=((year*37)%7-3)*.0035;
  shadowTransforms.push(place(slot,-.002,0,-.03,roll));
  boardTransforms.push(place(slot,.008,0,0,roll));
  for(const [sx,sy] of [[-1,1],[1,1]] as const)
   tapeTransforms.push(place(slot,.024,sx*(W.width/2-.035),sy*(W.height/2-.006),roll+sx*.5));

  const material=new THREE.MeshStandardMaterial({
   color:"#1b1b22",roughness:.82,metalness:0,
   emissive:new THREE.Color("#ffffff"),emissiveIntensity:0,
  });
  materials.push(material);
  const poster=new THREE.Mesh(posterGeo,material);
  poster.applyMatrix4(place(slot,.021,0,0,roll));
  poster.name="lineup-poster-"+year;
  poster.userData.discovery=slot.id;
  poster.renderOrder=4;
  root.add(poster);targets.push(poster);entries.push({slot,roll,material,mesh:poster});

  const texture=loader.load(lineupPosterSrc(year,mobile),t=>{
   if(!alive){t.dispose();return;}
   t.colorSpace=THREE.SRGBColorSpace;
   t.anisotropy=4;
   t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;
   material.map=t;material.color.set("#ffffff");
   // Low bunker light: let the paper carry a little of its own.
   material.emissiveMap=t;material.emissiveIntensity=highlighted===slot.id?.85:.38;
   material.needsUpdate=true;
   loaded++;root.userData.postersLoaded=loaded;
   onReady?.(loaded);
  },undefined,()=>{
   if(alive)root.userData.posterLoadFailure=String(root.userData.posterLoadFailure??"")+" "+year;
  });
  textures.push(texture);
  void i;
 });

 const batch=(geo:THREE.BufferGeometry,mat:THREE.Material,list:THREE.Matrix4[],name:string)=>{
  const mesh=new THREE.InstancedMesh(geo,mat,list.length);
  list.forEach((m,i)=>mesh.setMatrixAt(i,m));
  mesh.instanceMatrix.needsUpdate=true;
  mesh.computeBoundingSphere();
  mesh.name=name;mesh.raycast=()=>{};
  mesh.castShadow=mesh.receiveShadow=false;
  root.add(mesh);
  return mesh;
 };
 batch(shadowGeo,shadow,shadowTransforms,"lineup-poster-shadows").renderOrder=2;
 batch(boardGeo,board,boardTransforms,"lineup-poster-boards");
 batch(tapeGeo,tape,tapeTransforms,"lineup-poster-tape").renderOrder=5;

 parent.add(root);
 return {
  root,targets,slots,
  /** Gaze/proximity focus: the poster lifts off the wall a touch and glows. */
  setHighlight(id:string|null){
   if(id===highlighted)return;
   highlighted=id;
   for(const e of entries){
    const on=e.slot.id===id;
    e.material.emissiveIntensity=on?.85:.38;
    place(e.slot,.021+(on?.014:0),0,0,e.roll,on?1.045:1)
     .decompose(e.mesh.position,e.mesh.quaternion,e.mesh.scale);
   }
  },
  diagnostics:{posters:slots.length,drawCalls:slots.length+3},
  dispose(){
   alive=false;parent.remove(root);
   for(const g of geometries)g.dispose();
   for(const m of materials)m.dispose();
   for(const t of textures)t.dispose();
   root.clear();
  },
 };
}
