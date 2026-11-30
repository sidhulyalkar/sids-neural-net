import {jointAngle,type Joint,type Vec3} from './body';
import type {BodyFocus} from './visual';
export type JointSample=Partial<Record<Joint,Vec3|null>>;
export const angleDefinitions=[
 {id:'left-knee',label:'Left knee',region:'legs',joints:['leftHip','leftKnee','leftAnkle']},
 {id:'right-knee',label:'Right knee',region:'legs',joints:['rightHip','rightKnee','rightAnkle']},
 {id:'left-elbow',label:'Left elbow',region:'arms',joints:['leftShoulder','leftElbow','leftWrist']},
 {id:'right-elbow',label:'Right elbow',region:'arms',joints:['rightShoulder','rightElbow','rightWrist']},
 {id:'left-hip',label:'Left hip (trunk proxy)',region:'legs',joints:['chest','leftHip','leftKnee']},
 {id:'right-hip',label:'Right hip (trunk proxy)',region:'legs',joints:['chest','rightHip','rightKnee']},
 {id:'left-shoulder',label:'Left shoulder (trunk proxy)',region:'arms',joints:['pelvis','leftShoulder','leftElbow']},
 {id:'right-shoulder',label:'Right shoulder (trunk proxy)',region:'arms',joints:['pelvis','rightShoulder','rightElbow']},
] as const satisfies readonly {id:string;label:string;region:BodyFocus;joints:readonly [Joint,Joint,Joint]}[];
export type AngleId=typeof angleDefinitions[number]['id'];
export function readAngle(pose:JointSample,id:AngleId):number|null{
 const def=angleDefinitions.find(d=>d.id===id);
 if(!def)return null;
 const [a,b,c]=def.joints.map(j=>pose[j]);
 if(!a||!b||!c)return null;
 try{const v=jointAngle(a,b,c);return Number.isFinite(v)?v:null;}catch{return null;}
}
export function trunkInclination(pose:JointSample):number|null{
 const a=pose.pelvis,b=pose.chest;
 if(!a||!b)return null;
 const d=b.map((v,i)=>v-a[i]),norm=Math.hypot(...d);
 if(!Number.isFinite(norm)||norm<1e-8)return null;
 return Math.acos(Math.max(-1,Math.min(1,d[1]/norm)))*180/Math.PI;
}
export type AnglePoint={offsetMs:number;value:number|null};
export function angleTimeline(frames:readonly {offsetMs:number;joints:JointSample}[],id:AngleId):AnglePoint[]{
 return frames.map(f=>({offsetMs:f.offsetMs,value:readAngle(f.joints,id)}));
}
/** Keep endpoints on actual samples. Never draw lines across a missing sample or a gap >250ms. */
export function angleRuns(points:readonly AnglePoint[],maxGapMs=250):AnglePoint[][]{
 if(!Number.isFinite(maxGapMs)||maxGapMs<=0||maxGapMs>250)throw Error('Invalid gap limit');
 const runs:AnglePoint[][]=[];let current:AnglePoint[]=[];
 for(const p of points){
  const previous=current.at(-1);
  if(p.value===null||!Number.isFinite(p.value)||(previous&&(p.offsetMs<=previous.offsetMs||p.offsetMs-previous.offsetMs>maxGapMs))){
   if(current.length)runs.push(current);current=[];
  }
  if(p.value!==null&&Number.isFinite(p.value))current.push(p);
 }
 if(current.length)runs.push(current);
 return runs;
}
export function angleSummary(points:readonly AnglePoint[]){
 const values=points.flatMap(p=>p.value===null||!Number.isFinite(p.value)?[]:[p.value]).sort((a,b)=>a-b);
 const n=values.length,m=Math.floor(n/2);
 return {available:n,total:points.length,median:n?(n%2?values[m]:(values[m-1]+values[m])/2):null,min:n?values[0]:null,max:n?values[n-1]:null};
}
