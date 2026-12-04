import {jointNames,jointAngle,type Joint,type Pose,type Vec3} from './body';
type Sparse=Partial<Record<Joint,Vec3|null>>;
export type MotionFrame={offsetMs:number;joints:Sparse};
export type Ghost={offsetMs:number;pose:Partial<Pose>};
export type JointSpeeds=Partial<Record<Joint,number>>;
export type MotionOverlay={ghosts:readonly Ghost[];speeds:JointSpeeds;speedEnabled:boolean};
const triples:readonly [Joint,Joint,Joint][]=[['leftHip','leftKnee','leftAnkle'],['rightHip','rightKnee','rightAnkle'],['leftShoulder','leftElbow','leftWrist'],['rightShoulder','rightElbow','rightWrist']];
function usable(f:MotionFrame){return jointNames.some(j=>f.joints[j]!=null);}
function angle(p:Sparse,a:Joint,b:Joint,c:Joint){const x=p[a],y=p[b],z=p[c];if(!x||!y||!z)return null;try{const v=jointAngle(x,y,z);return Number.isFinite(v)?v:null;}catch{return null;}}
/** For validated, strictly ordered sequences. No interpolation or inferred samples. */
export function observedMotion(frames:readonly MotionFrame[],cursor:number,spacingMs=150){
 if(!Number.isInteger(spacingMs)||spacingMs<50||spacingMs>500)throw Error('Invalid ghost spacing');
 const result:{ghostFrames:MotionFrame[];speeds:JointSpeeds;sourceMs:number|null}={ghostFrames:[],speeds:{},sourceMs:null};
 if(!frames.length||!Number.isFinite(cursor)||cursor<0||cursor>frames[frames.length-1].offsetMs)return result;
 let low=0,high=frames.length-1;
 while(low<high){const mid=Math.ceil((low+high)/2);if(frames[mid].offsetMs<=cursor)low=mid;else high=mid-1;}
 const current=frames[low];
 if(cursor-current.offsetMs>250||!usable(current))return result;
 result.sourceMs=current.offsetMs;
 const previous=frames[low-1],dt=previous?current.offsetMs-previous.offsetMs:0;
 if(previous&&dt>0&&dt<=250){
  for(const [a,b,c] of triples){
   const x=angle(previous.joints,a,b,c),y=angle(current.joints,a,b,c);
   if(x!==null&&y!==null)result.speeds[b]=Math.abs(y-x)*1000/dt;
  }
 }
 let target=current.offsetMs-spacingMs;
 for(let i=low-1;i>=0&&result.ghostFrames.length<3;i--){
  const f=frames[i],gap=frames[i+1].offsetMs-f.offsetMs;
  if(gap<=0||gap>250||!usable(f)||current.offsetMs-f.offsetMs>spacingMs*3+250)break;
  if(f.offsetMs<=target){result.ghostFrames.push(f);target=f.offsetMs-spacingMs;}
 }
 return result;
}
export function speedColor(speed:number|undefined){
 if(speed===undefined||!Number.isFinite(speed)||speed<0)return '#82949e';
 if(speed<30)return '#8ac5b5';
 if(speed<90)return '#d9cb89';
 if(speed<180)return '#e7a46e';
 return '#ef817a';
}
