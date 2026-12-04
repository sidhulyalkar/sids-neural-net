import {kneeAngle,type PoseSequence} from './poseReplay';
export type Side='left'|'right';
export type MovementWindow={startMs:number;endMs:number;validMs:number;coverage:number;meanAngleDeg:number|null;meanAbsSpeedDegS:number|null;rangeDeg:number|null};
export const MOVEMENT_VERSION='knee-window-v1';
export function movementWindows(sequence:PoseSequence,side:Side,windowMs=1000,maxGapMs=250):MovementWindow[]{
 if(!Number.isInteger(windowMs)||windowMs<500||windowMs>10000||!Number.isInteger(maxGapMs)||maxGapMs<1||maxGapMs>250)throw new RangeError('Invalid window settings');
 const frames=sequence.frames,end=frames.at(-1)!.offsetMs;
 const angles=frames.map(f=>kneeAngle(f.joints,side));
 const output:MovementWindow[]=[];
 for(let start=0,index=0;start<end;start+=windowMs){
  const stop=Math.min(start+windowMs,end);
  let validMs=0,angleIntegral=0,absChange=0,min=Infinity,max=-Infinity;
  while(index+1<frames.length&&frames[index+1].offsetMs<=start)index++;
  for(let i=index;i+1<frames.length&&frames[i].offsetMs<stop;i++){
   const a=frames[i].offsetMs,b=frames[i+1].offsetMs,dt=b-a,x=angles[i],y=angles[i+1];
   if(dt<=0||dt>maxGapMs||x===null||y===null)continue;
   const left=Math.max(a,start),right=Math.min(b,stop),overlap=right-left;
   if(overlap<=0)continue;
   // Linear within observed short intervals only, never across missing samples.
   const u=x+(y-x)*(left-a)/dt,v=x+(y-x)*(right-a)/dt;
   validMs+=overlap;angleIntegral+=(u+v)/2*overlap;absChange+=Math.abs(v-u);
   min=Math.min(min,u,v);max=Math.max(max,u,v);
  }
  const coverage=validMs/(stop-start),qualified=coverage>=.8&&validMs>=400;
  output.push({startMs:start,endMs:stop,validMs,coverage,
   meanAngleDeg:qualified?angleIntegral/validMs:null,
   meanAbsSpeedDegS:qualified?absChange/(validMs/1000):null,rangeDeg:qualified?max-min:null});
 }
 return output;
}
export function similarWindows(query:MovementWindow,windows:readonly MovementWindow[],limit=3){
 const vector=(w:MovementWindow)=>w.meanAngleDeg===null||w.meanAbsSpeedDegS===null||w.rangeDeg===null?null:
  [w.meanAngleDeg/180,w.meanAbsSpeedDegS/180,w.rangeDeg/180];
 const q=vector(query);if(!q)return [];
 return windows.filter(w=>w.startMs!==query.startMs).flatMap(w=>{
  const v=vector(w);return v?[{window:w,distance:Math.hypot(...v.map((n,i)=>n-q[i]))}]:[];
 }).sort((a,b)=>a.distance-b.distance||a.window.startMs-b.window.startMs).slice(0,limit);
}
