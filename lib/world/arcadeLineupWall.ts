import {ARCADE_CAVE,arcadeCaveFloorHeight} from "./model";
import {sampleCavernArt,type CavernPoint} from "./arcadeCavernSurface";
import {CAVERN_LINEUP_POSTERS} from "./arcadeLineupPosters";

/**
 * The Auditory Cortex poster run: one flyer per year pasted along the arcade
 * cavern's left wall at eye level, below the painted murals (v<.26) and short
 * of the left game niche (z<-68.62). Posters are flat boards that follow the
 * wall by arc length, so they keep their 3:4 shape where the cave widens.
 */
export const LINEUP_WALL={
 width:.78,height:1.04,gap:.1,
 /** Poster centre above the local cave floor (top edge ~1.5 m, mural band starts ~1.8 m). */
 centreHeight:.98,
 zStart:-81.2,zEnd:-68.95,
 /** Off the rock, toward the cave centre, so the board never z-fights the shell. */
 standoff:.075,
 /** Where a visitor stands to read one: this far out from the board. */
 viewDistance:1.7,
} as const;

export type LineupPosterSlot={
 year:number;id:string;
 centre:CavernPoint;normal:CavernPoint;yaw:number;
 view:{x:number;z:number};
};

/** Height of the left-wall sample above floor for a given v (monotonic on the lower facet). */
function wallAt(z:number,height:number){
 const floor=arcadeCaveFloorHeight({x:16,z});
 let lo=0,hi=.5;
 for(let i=0;i<24;i++){
  const mid=(lo+hi)/2;
  const s=sampleCavernArt("left",z,.5,mid,LINEUP_WALL.standoff);
  if(!s)return null;
  if(s.position.y-floor<height)lo=mid;else hi=mid;
 }
 return sampleCavernArt("left",z,.5,(lo+hi)/2,LINEUP_WALL.standoff);
}

export function lineupPosterSlots(years:readonly number[]=CAVERN_LINEUP_POSTERS.map(p=>p.year)):LineupPosterSlot[]{
 const W=LINEUP_WALL;
 // Arc length along the wall at poster height, sampled every 2 cm.
 const path:{z:number;s:number;p:CavernPoint;n:CavernPoint}[]=[];
 let s=0,prev:CavernPoint|null=null;
 for(let z=W.zStart;z<=W.zEnd+1e-9;z+=.02){
  const at=wallAt(z,W.centreHeight);
  if(!at)throw Error("Lineup wall leaves the cave shell at z="+z.toFixed(2));
  if(prev)s+=Math.hypot(at.position.x-prev.x,at.position.z-prev.z);
  path.push({z,s,p:at.position,n:at.normal});prev=at.position;
 }
 const need=years.length*W.width+(years.length-1)*W.gap;
 if(need>s)throw Error(`Lineup wall too short: ${need.toFixed(2)} m of posters on ${s.toFixed(2)} m of rock`);
 const first=(s-need)/2+W.width/2;
 return years.map((year,i)=>{
  const target=first+i*(W.width+W.gap);
  const k=path.findIndex(q=>q.s>=target);
  const a=path[Math.max(0,k-1)],b=path[k];
  const t=b.s===a.s?0:(target-a.s)/(b.s-a.s);
  const centre={x:a.p.x+(b.p.x-a.p.x)*t,y:0,z:a.p.z+(b.p.z-a.p.z)*t};
  centre.y=arcadeCaveFloorHeight({x:16,z:centre.z})+W.centreHeight;
  // Face along the horizontal wall normal; the rock's slight lean is ignored so posters hang plumb.
  const tx=b.p.x-a.p.x,tz=b.p.z-a.p.z,tl=Math.hypot(tx,tz)||1;
  const normal={x:tz/tl,y:0,z:-tx/tl};
  if(normal.x<0){normal.x*=-1;normal.z*=-1;} // left wall: into the cave is +x
  return {
   year,id:"lineup-poster:"+year,centre,normal,
   yaw:Math.atan2(normal.x,normal.z),
   view:{x:centre.x+normal.x*W.viewDistance,z:centre.z+normal.z*W.viewDistance},
  };
 });
}

export const lineupPosterYear=(id:string|null|undefined)=>{
 const m=/^lineup-poster:(\d{4})$/.exec(id??"");
 return m?Number(m[1]):null;
};

/** Inside the cavern and close enough to read the poster. */
export const LINEUP_READ_DISTANCE=3.2;
export const lineupWallBounds={zMin:LINEUP_WALL.zStart,zMax:LINEUP_WALL.zEnd,caveZ:ARCADE_CAVE.wall.z};
