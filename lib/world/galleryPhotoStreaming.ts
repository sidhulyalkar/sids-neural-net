/** Deterministic photo upload policy independent of Three.js and the DOM.
 * A focused photograph always gets first residency, including when it is
 * farther away than two nearer wall frames in the same chamber.
 */
export type StreamingGallerySlot={id:string;x:number;z:number};
export type StreamingPoint={x:number;z:number};
export function galleryHighResPriority(
 slots:readonly StreamingGallerySlot[],point:StreamingPoint,limit:number,
 focusId:string|null=null,
 ahead:StreamingPoint|null=null,
):number[]{
 const cap=Number.isFinite(limit)?Math.max(0,Math.min(slots.length,Math.floor(limit))):0;
 if(cap===0)return [];
 const focus=focusId===null?-1:slots.findIndex(s=>s.id===focusId);
 const near=slots.map((s,i)=>({i,d:Math.hypot(s.x-point.x,s.z-point.z)}))
   .filter(e=>e.d<14||e.i===focus)
   .sort((a,b)=>a.d-b.d||a.i-b.i)
   .map(e=>e.i);
 if(focus>=0){
  return [focus,...near.filter(i=>i!==focus)].slice(0,cap);
 }
 const selected=near.slice(0,cap);
 // Protect the closest three desktop slots (and both mobile slots).
 // At most one desktop slot can anticipate the reachable walking direction.
 if(cap>=4&&ahead&&Number.isFinite(ahead.x)&&Number.isFinite(ahead.z)&&
    Math.hypot(ahead.x-point.x,ahead.z-point.z)>=.6){
  const protectedSlots=selected.slice(0,cap-1);
  const predicted=slots.map((s,i)=>({i,d:Math.hypot(s.x-ahead.x,s.z-ahead.z),
    current:Math.hypot(s.x-point.x,s.z-point.z)}))
    .filter(s=>s.d<14&&s.current<14&&!protectedSlots.includes(s.i))
    .sort((a,b)=>a.d-b.d||a.i-b.i)[0];
  if(predicted)return [...protectedSlots,predicted.i];
 }
 return selected;
}

/** A bounded directional lookahead, clipped by the caller's real walkable
 * volume. No prediction when stopped, malformed or blocked at a wall. */
export function galleryPreparationPoint(point:StreamingPoint,heading:StreamingPoint,speed:number,
 constrain:(from:StreamingPoint,to:StreamingPoint)=>StreamingPoint):StreamingPoint|null{
 const norm=Math.hypot(heading.x,heading.z);
 if(!Number.isFinite(speed)||speed<.65||!Number.isFinite(norm)||norm<1e-6||
    !Number.isFinite(point.x)||!Number.isFinite(point.z))return null;
 const distance=Math.min(3.5,speed*1.25);
 const ahead=constrain(point,{x:point.x+heading.x/norm*distance,z:point.z+heading.z/norm*distance});
 const moved=Math.hypot(ahead.x-point.x,ahead.z-point.z);
 return Number.isFinite(moved)&&moved>=.6&&moved<=distance+1e-6?ahead:null;
}
/** Desktop's 7x7 photo atlas is 2688²; mobile only needs 1792².
 * This saves ~56% of atlas VRAM without lowering native focused photos.
 */
export function galleryAtlasTileSize(smallScreen:boolean):number{
 return smallScreen?256:384;
}
export function galleryAtlasGpuBytes(tile:number,columns=7):number{
 const edge=tile*columns;
 // RGBA8 and a full mip chain (upper bound includes the 1/3 pyramid).
 return Math.ceil(edge*edge*4*4/3);
}

/**
 * Fill only available decoder slots. Keeping this separate from the GPU
 * residency limit prevents fast camera movement from launching dozens of
 * simultaneous high-resolution image.decode() operations on mobile.
 * Selection is already ordered with the inspected photograph first.
 */
export function galleryDecodeQueue(
 desired:readonly number[],
 resident:ReadonlySet<number>,
 inflight:ReadonlySet<number>,
 maxInflight:number,
):number[]{
 const slots=Number.isFinite(maxInflight)
   ?Math.max(0,Math.floor(maxInflight)-inflight.size):0;
 if(slots===0)return [];
 const seen=new Set<number>();
 const requests:number[]=[];
 for(const i of desired){
  if(!Number.isInteger(i)||i<0||resident.has(i)||inflight.has(i)||seen.has(i))
   continue;
  seen.add(i);requests.push(i);
  if(requests.length>=slots)break;
 }
 return requests;
}

/** Upload size, not archival source size. Keep the source file untouched.
 * A 390px phone cannot display 2400 image pixels across a 3D picture.
 * Larger sources are shrunk before GPU texture upload to avoid ~17MB each.
 */
export function galleryNativeTextureSize(width:number,height:number,
 smallScreen:boolean,hardwareMaxTextureSize=4096){
 const widthOk=Number.isFinite(width)&&width>0?Math.floor(width):1;
 const heightOk=Number.isFinite(height)&&height>0?Math.floor(height):1;
 const hardware=Number.isFinite(hardwareMaxTextureSize)&&hardwareMaxTextureSize>0
   ?Math.floor(hardwareMaxTextureSize):4096;
 const maxEdge=Math.max(1,Math.min(hardware,smallScreen?1536:2048));
 const ratio=Math.min(1,maxEdge/Math.max(widthOk,heightOk));
 return {
  width:Math.max(1,Math.round(widthOk*ratio)),
  height:Math.max(1,Math.round(heightOk*ratio)),
  needsResize:ratio<1,
 };
}

/** Native-HD fade over the always-visible atlas. Behaves consistently across
 * low-power phones and fast desktop GPUs; no wall-clock timers or allocations.
 */
export function galleryFadeAlpha(current:number,deltaSeconds:number):number{
  const alpha=Number.isFinite(current)?Math.max(0,Math.min(1,current)):0;
  const dt=Number.isFinite(deltaSeconds)?Math.max(0,Math.min(.3,deltaSeconds)):0;
  return Math.min(1,alpha+dt*4.5);
}
