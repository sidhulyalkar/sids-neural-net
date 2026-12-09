import type * as THREE from "three/src/Three.Core.js";
/** Passing a full Three.Core namespace defeats Turbopack tree-shaking. Accept
 * only the constructors actually used to render the mural meshes. */
type ArcadeThree=Pick<typeof import("three/src/Three.Core.js"),
 "CanvasTexture"|"BufferGeometry"|"Float32BufferAttribute"|
 "MeshStandardMaterial"|"Color"|"DoubleSide"|"Mesh"|"Group"|"TextureLoader"|
 "SRGBColorSpace"|"RepeatWrapping"|"LinearMipmapLinearFilter">;
import {ARCADE_CAVERN_MURALS,validateArcadeArtManifest} from "@/lib/world/arcadeCavernArtManifest";
import {ARCADE_MURAL_ART_ASSETS,validateArcadeMuralAssets} from "@/lib/world/arcadeCavernAssetManifest";
import {createArcadeStoneLining} from "./worldArcadeStoneLining";
import {createShastaPhotoStencil} from "./worldArcadeShastaStencil";
import {createArcadeCarvedAlcoves} from "./worldArcadeCarvedAlcoves";
import {composeArcadeGallery,composeArcadeGamePlaques} from "./worldArcadePhotoGallery";
import {ARCADE_CAVE,arcadeCaveFloorHeight} from "@/lib/world/model";
import {sampleCavernArt,type CavernArtTheme,type CavernArtSurface,type CavernMural} from "@/lib/world/arcadeCavernSurface";

const TAU=Math.PI*2;
type Paint=CanvasRenderingContext2D;
function randomFor(id:string){
 let h=2166136261;
 for(const ch of id){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}
 return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296;};
}
function stroke(ctx:Paint,points:readonly (readonly [number,number])[],color:string,width:number,glow=0){
 if(points.length<2)return;
 ctx.save();ctx.beginPath();ctx.moveTo(...points[0]);
 for(let i=1;i<points.length-1;i++){
  const a=points[i],b=points[i+1];
  ctx.quadraticCurveTo(a[0],a[1],(a[0]+b[0])*.5,(a[1]+b[1])*.5);
 }
 ctx.lineTo(...points[points.length-1]);
 ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle=color;
 ctx.lineWidth=width;ctx.shadowColor=color;ctx.shadowBlur=glow;ctx.stroke();ctx.restore();
}
function polygon(ctx:Paint,points:readonly [number,number][],fill:string,alpha=1){
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=fill;ctx.beginPath();
 points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
 ctx.closePath();ctx.fill();ctx.restore();
}
function paintFloor(ctx:Paint){
 // Wide, restrained inlaid wheels and chalk arrows. No floor typography:
 // third-person camera rotation makes lettering read mirrored at some angles.
 const draw=(pts:readonly [number,number][],color:string,width:number,alpha=1)=>{
  ctx.save();ctx.globalAlpha=alpha;
  stroke(ctx,pts,color,width);ctx.restore();
 };
 // The painted edge runs are intentionally broad, broken and asymmetric,
 // complementing the existing teal/gold 3D wayfinding breadcrumb trail.
 for(const [side,x,col] of [
  ["left",130,"#82cfca"],["right",900,"#f5c27a"],
 ] as const){
  const sign=side==="left"?1:-1;
  draw([[x,24],[x-sign*39,248],[x+sign*13,469],
   [x-sign*27,715],[x+sign*17,982]],col,18,.65);
  draw([[x+sign*30,32],[x-sign*6,255],[x+sign*42,465],
   [x+sign*4,721],[x+sign*43,981]],col,5,.35);
 }
 // Three directions to the arcade, composed as bold filled paint/stencil,
 // never as thin text or repeating small outlines.
 for(const y of [208,516,824]){
  polygon(ctx,[[467,y+74],[467,y+8],[420,y+8],
   [512,y-95],[605,y+8],[556,y+8],[556,y+74]],
  "#b4ded4",.23);
  draw([[458,y+78],[458,y+11],[421,y+11],[512,y-82],
   [604,y+11],[567,y+11],[567,y+78]],"#dbe9db",5,.38);
 }
 // Skateboard tire marks with broad worn tread blocks.
 const tracks=[{x:262,y:315,a:-.32},{x:788,y:645,a:.36}];
 for(const track of tracks){
  ctx.save();ctx.translate(track.x,track.y);ctx.rotate(track.a);
  for(const side of [-1,1]){
   const x=side*35;
   draw([[x,-159],[x+5,-60],[x-8,64],[x+4,156]],
    "#1a2225",20,.46);
   for(let k=0;k<11;k++){
    const y=-151+k*29;
    polygon(ctx,[[x-14,y-9],[x+12,y-11],[x+9,y+8],
     [x-17,y+10]],"#a38d78",.18);
   }
  }
  ctx.restore();
 }
 // Two recognizably husky-like paw tread symbols use filled paint masses.
 for(const [x,y,angle] of [[292,747,-.21],[708,265,.34]] as const){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.fillStyle="#b6d5ca";ctx.globalAlpha=.35;
  ctx.beginPath();ctx.ellipse(0,17,40,33,0,0,TAU);ctx.fill();
  for(const [dx,dy] of [[-39,-24],[-14,-43],[16,-42],[41,-25]]){
   ctx.beginPath();ctx.ellipse(dx,dy,14,18,-.12,0,TAU);ctx.fill();
  }
  ctx.restore();
 }
}
function emptyPaint(three:ArcadeThree){
 const canvas=document.createElement("canvas");
 canvas.width=2;canvas.height=2;
 const paint=new three.CanvasTexture(canvas);
 paint.colorSpace=three.SRGBColorSpace;
 const glow=new three.CanvasTexture(canvas);
 glow.colorSpace=three.SRGBColorSpace;
 return {paint,glow};
}
function atmosphereTexture(three:ArcadeThree){
 const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=1024;
 const ctx=canvas.getContext("2d");
 if(!ctx)throw Error("Arcade paint canvas unavailable");
 paintFloor(ctx);
 const texture=new three.CanvasTexture(canvas);
 texture.colorSpace=three.SRGBColorSpace;
 texture.anisotropy=4;
 return texture;
}
function surfaceMesh(surface:CavernArtSurface,z0:number,z1:number,
 v0:number,v1:number,texture:THREE.Texture,name:string,
 three:ArcadeThree,zSegments=34,vSegments=14,
 glow?:THREE.Texture,bump?:THREE.Texture,
 backRange?:readonly [number,number]){
 const vertices:number[]=[],uvs:number[]=[],indices:number[]=[];
 const left=surface==="left";
 for(let iz=0;iz<=zSegments;iz++)for(let iv=0;iv<=vSegments;iv++){
  const t=iz/zSegments,s=iv/vSegments;
  const z=z0+(z1-z0)*t,v=v0+(v1-v0)*s;
  const u=surface==="floor"||surface==="ceiling"?s:
   surface==="back"&&backRange?
     backRange[0]+(backRange[1]-backRange[0])*t:
   surface==="back"?t:.5;
  const mapped=sampleCavernArt(surface,z,u,v,.056);
  if(!mapped)throw Error("Invalid paint placement: "+name+" "+z+" "+v);
  const p=mapped.position;
  vertices.push(p.x,p.y,p.z);
  // Wall horizontal = longitudinal cave axis; floor horizontal = X axis.
  // The rear (+Z longitudinal) wall is viewed from -Z: viewer-right is
  // world -X. Flip U only on that back surface so painted text reads
  // left-to-right, matching the separately oriented carved game titles.
  uvs.push(surface==="floor"||surface==="ceiling"?s:
   (surface==="back"||left)?1-t:t,
   surface==="floor"||surface==="ceiling"?t:s);
 }
 for(let iz=0;iz<zSegments;iz++)for(let iv=0;iv<vSegments;iv++){
  const i=iz*(vSegments+1)+iv;
  indices.push(i,i+vSegments+1,i+1,i+1,i+vSegments+1,i+vSegments+2);
 }
 const g=new three.BufferGeometry();
 g.setAttribute("position",new three.Float32BufferAttribute(vertices,3));
 g.setAttribute("uv",new three.Float32BufferAttribute(uvs,2));
 g.setIndex(indices);g.computeVertexNormals();
 const mat=new three.MeshStandardMaterial({
  map:texture,emissiveMap:glow??null,
  emissive:new three.Color(glow?"#ffffff":"#73665e"),
  emissiveIntensity:glow?.85:.12,transparent:true,opacity:.97,
  bumpMap:bump??null,bumpScale:.025,
  alphaTest:.015,depthWrite:false,
  side:three.DoubleSide,roughness:1,polygonOffset:true,
  polygonOffsetFactor:-2,polygonOffsetUnits:-2,
 });
 const mesh=new three.Mesh(g,mat);
 mesh.name=name;mesh.castShadow=false;mesh.receiveShadow=false;
 mesh.raycast=()=>{};mesh.renderOrder=3;
 return mesh;
}
/** Pooled corner-stencil frames around, never over, the three playable
 * carved game targets. One non-raycast mesh for all 24 short paint strips.
 * The accurate hitboxes and carved title glyphs remain in worldRenderer. */
function createNicheGraffitiFrames(three:ArcadeThree){
 const floor=arcadeCaveFloorHeight(ARCADE_CAVE.wall),panelY=floor+2.35;
 const niches=[
  {x:10.35,z:-67,yaw:Math.PI/2,color:"#75bce7"},
  {x:16,z:-63.45,yaw:0,color:"#e9c17a"},
  {x:21.65,z:-67,yaw:-Math.PI/2,color:"#b2a0eb"},
 ];
 const positions:number[]=[],colors:number[]=[],indices:number[]=[];
 for(const niche of niches){
  const color=new three.Color(niche.color);
  const basis=(u:number,v:number)=>{
   const offset=.104;
   return [
    niche.x+Math.cos(niche.yaw)*u+Math.sin(niche.yaw)*offset,
    panelY+v,
    niche.z-Math.sin(niche.yaw)*u-Math.cos(niche.yaw)*offset,
   ];
  };
  const paintLine=(x0:number,y0:number,x1:number,y1:number,thickness:number)=>{
   const len=Math.hypot(x1-x0,y1-y0)||1;
   const ox=-(y1-y0)/len*thickness*.5;
   const oy=(x1-x0)/len*thickness*.5;
   const start=positions.length/3;
   for(const [u,v] of [[x0+ox,y0+oy],[x0-ox,y0-oy],
    [x1+ox,y1+oy],[x1-ox,y1-oy]]){
    positions.push(...basis(u,v));colors.push(color.r,color.g,color.b);
   }
   indices.push(start,start+1,start+2,start+1,start+3,start+2);
  };
  const halfW=2.07,halfH=1.54,arm=.54;
  for(const sx of [-1,1]){
   for(const sy of [-1,1]){
    paintLine(sx*halfW,sy*halfH,sx*(halfW-arm),sy*halfH,.067);
    paintLine(sx*halfW,sy*halfH,sx*halfW,sy*(halfH-arm),.067);
   }
  }
  // Painted skill/score ticks below each carved target, distinct by color.
  for(const k of [-1,0,1]){
   paintLine(k*.19,-1.69,k*.19+.10,-1.69,.042);
  }
 }
 const geo=new three.BufferGeometry();
 geo.setAttribute("position",new three.Float32BufferAttribute(positions,3));
 geo.setAttribute("color",new three.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const mat=new three.MeshStandardMaterial({
  color:new three.Color("#ffffff"),vertexColors:true,transparent:true,
  opacity:.91,depthWrite:false,side:three.DoubleSide,roughness:.82,
  emissive:new three.Color("#575048"),emissiveIntensity:.34,
 });
 const mesh=new three.Mesh(geo,mat);
 mesh.name="arcade-niche-graffiti-frames";
 mesh.castShadow=false;mesh.receiveShadow=false;mesh.raycast=()=>{};
 mesh.renderOrder=4;
 return mesh;
}

export function createWorldArcadeGraffiti(scene:THREE.Scene,three:ArcadeThree,
 onAssetReady?:(count:number,detail?:{kind:string;photoCount:number})=>void){
 const issues=[
  ...validateArcadeArtManifest(ARCADE_CAVERN_MURALS),
  ...validateArcadeMuralAssets(),
 ];
 if(issues.length)throw Error("Cave mural manifest: "+issues.join("; "));
 const root=new three.Group();root.name="arcade-cavern-games-and-photos";
 const meshes:THREE.Mesh[]=[],textures:THREE.Texture[]=[];
 const loader=new three.TextureLoader();
 let alive=true;
 let authoredReady=0;
 // One image decode/composite per theme even when a gallery wraps from the
 // side wall onto the rear rock. Reuse the same CanvasTexture on both meshes.
 const galleryCache=new Map<string,ReturnType<typeof composeArcadeGallery>>();
 const galleryKind=(theme:CavernArtTheme)=>
  theme==="shasta-gallery"||theme==="nature-gallery"||
  theme==="game-gallery"||theme==="feature-gallery";
 const installAuthored=(wall:THREE.Mesh,painted:THREE.Texture,
  opacity:number)=>{
  if(!alive)return;
  const material=wall.material as THREE.MeshStandardMaterial;
  material.map=painted;
  material.opacity=opacity;
  // Tiny ink bounce keeps the photographs readable from the player's
  // normal camera in dim basalt.
  material.emissive=new three.Color("#e2d3c7");
  material.emissiveMap=painted;
  material.emissiveIntensity=.08;
  material.needsUpdate=true;
  authoredReady++;
  root.userData.authoredMuralsReady=authoredReady;
  onAssetReady?.(authoredReady);
 };
 const stone=createArcadeStoneLining(three);
 meshes.push(stone.mesh);textures.push(stone.texture,stone.heightTexture);root.add(stone.mesh);
 for(const mural of ARCADE_CAVERN_MURALS){
  const artwork=ARCADE_MURAL_ART_ASSETS[mural.theme];
  const {paint,glow}=emptyPaint(three);
  textures.push(paint,glow);
  const wall=surfaceMesh(mural.surface,mural.z0,mural.z1,
   mural.v0,mural.v1,paint,"paint-"+mural.id,three,
   mural.surface==="back"?1:34,14,glow,stone.texture,
   mural.u0!==undefined&&mural.u1!==undefined?
     [mural.u0,mural.u1]:undefined);
  // For the rear upper band the longitudinal z dimension is zero: texture
  // horizontal must use wall width, not the degenerate z-coordinate.
  meshes.push(wall);root.add(wall);
  if(galleryKind(mural.theme)){
   const kind=mural.theme as "shasta-gallery"|"nature-gallery"|
    "game-gallery"|"feature-gallery";
   if(!galleryCache.has(kind))
    galleryCache.set(kind,composeArcadeGallery(kind,three));
   galleryCache.get(kind)!.then(({texture,photoCount})=>{
    if(!alive){texture.dispose();return;}
    if(!textures.includes(texture))textures.push(texture);
    installAuthored(wall,texture,1);
    root.userData[kind+"-images"]=photoCount;
    onAssetReady?.(authoredReady,{kind,photoCount});
   }).catch(error=>{
    if(alive)root.userData.galleryLoadFailure=
      kind+": "+(error instanceof Error?error.message:String(error));
   });
  }else if(artwork){
   // A source-authored mural is loaded from this site's /public files.
   const source=loader.load(artwork.src,(loaded)=>{
    if(!alive)return;
    loaded.colorSpace=three.SRGBColorSpace;
    loaded.anisotropy=4;
    const image=loaded.image as HTMLImageElement;
    const rendered=artwork.presentation==="shasta-photo-stencil"
     ?createShastaPhotoStencil(image,three):loaded;
    if(rendered!==loaded)textures.push(rendered);
    installAuthored(wall,rendered,artwork.opacity);
   },undefined,()=>{
    root.userData.muralArtLoadFailure=artwork.src;
   });
   textures.push(source);
  }
 }
 // Game artwork is also presented IN each existing game target, not only
 // on the separate poster-gallery wall. All meshes share the cave shell
 // sampler and remain non-raycast; the original invisible gameplay target
 // boxes retain exclusive selection/interaction responsibilities.
 // Each game's title screen fills as much of its bay as the carved rock allows (~3.5 x 2.4 m).
 const plaquePositions=[
  {surface:"left" as const,z0:-68.74,z1:-65.26,v0:.19,v1:.633},
  {surface:"back" as const,z0:-63.32,z1:-63.32,v0:.14,v1:.58,
   range:[.36,.64] as const},
  {surface:"right" as const,z0:-68.74,z1:-65.26,v0:.19,v1:.633},
 ];
 const plaqueWalls=plaquePositions.map((p,index)=>{
  const blank=emptyPaint(three);
  textures.push(blank.paint,blank.glow);
  const wall=surfaceMesh(p.surface,p.z0,p.z1,
   p.v0,p.v1,blank.paint,"arcade-game-cover-"+index,three,
   p.surface==="back"?24:28,12,blank.glow,stone.texture,
   "range" in p?p.range:undefined);
  (wall.material as THREE.MeshStandardMaterial).emissiveIntensity=.06;
  wall.renderOrder=3;
  meshes.push(wall);root.add(wall);
  return wall;
 });
 composeArcadeGamePlaques(three).then(pictures=>{
  if(!alive){for(const picture of pictures)picture.dispose();return;}
  for(const [index,picture] of pictures.entries()){
   textures.push(picture);
   const material=plaqueWalls[index].material as THREE.MeshStandardMaterial;
   material.map=picture;
   material.emissiveMap=picture;
   material.emissive=new three.Color("#e1d6c4");
   material.emissiveIntensity=.16;
   material.needsUpdate=true;
  }
  root.userData.arcadeGamePlaquesReady=pictures.length;
  onAssetReady?.(authoredReady,{kind:"game-plaques",
   photoCount:pictures.length});
 }).catch(error=>{
  if(alive)root.userData.arcadeGamePlaquesFailure=
   error instanceof Error?error.message:String(error);
 });
 // Floor wayfinding paint only; the ceiling stays bare rock.
 {
  const tex=atmosphereTexture(three);textures.push(tex);
  const mesh=surfaceMesh("floor",-79,-65,.06,.93,tex,"paint-floor",three,38,16,
   undefined,stone.texture);
  meshes.push(mesh);root.add(mesh);
 }
 // Irregular carved arch rocks sit only on the OUTSIDE of existing game
 // selection rectangles, so they never alter the raycast or walking model.
 const carvedAlcoves=createArcadeCarvedAlcoves(three);
 root.add(carvedAlcoves);meshes.push(carvedAlcoves);
 root.userData.carvedAlcoves=true;
 const nicheFrames=createNicheGraffitiFrames(three);
 root.add(nicheFrames);meshes.push(nicheFrames);
 scene.add(root);
 const triangles=meshes.reduce((sum,m)=>sum+(m.geometry.index?.count??0)/3,0);
 return {
  root,diagnostics:{murals:ARCADE_CAVERN_MURALS.length,
   drawCalls:meshes.length,triangles,materials:meshes.length,
   textureCount:textures.length},
  dispose(){
   alive=false;
   scene.remove(root);
   for(const mesh of meshes){mesh.geometry.dispose();
    (mesh.material as THREE.Material).dispose();}
   for(const texture of textures)texture.dispose();
   root.clear();
  },
 };
}
