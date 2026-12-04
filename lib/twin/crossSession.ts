import {jointAngle,type Joint,type Vec3} from './body';
import {recordingProvenance} from './recordingProvenance';
import {envelopeSegments,segmentGeometry} from './envelope';

export type SessionPose=Partial<Record<Joint,Vec3|null>>;
export type SessionSequence={
 sessionId:string;artifactId:string;modelVersion:string;coordinateFrame:string;evidence:string;sourceSha256?:string;
 frames:readonly {offsetMs:number;joints:SessionPose}[];
};
function median(values:readonly number[]){
 const sorted=[...values].sort((a,b)=>a-b),i=Math.floor(sorted.length/2);
 return sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2;
}
export function assertComparable(sequences:readonly SessionSequence[]){
 if(sequences.length<3||sequences.length>12)throw new Error('Use 3–12 separate recording sessions');
 if(new Set(sequences.map(s=>s.sessionId)).size!==sequences.length||new Set(sequences.map(s=>s.artifactId)).size!==sequences.length)throw new Error('Distinct session and artifact IDs required');
 recordingProvenance(sequences);
 const first=sequences[0];
 if(sequences.some(s=>s.modelVersion!==first.modelVersion||s.coordinateFrame!==first.coordinateFrame||s.evidence!==first.evidence))throw new Error('Use the same estimator version, coordinate frame and evidence class');
 if(sequences.some(s=>s.frames.length<1||s.frames.length>6000))throw new Error('Invalid frame count');
}
function segmentMedian(sequence:SessionSequence,from:Joint,to:Joint){
 const lengths=sequence.frames.flatMap(f=>{
  const a=f.joints[from],b=f.joints[to],g=a&&b?segmentGeometry(a,b):null;
  return g?[g.length]:[];
 });
 return lengths.length>=5&&lengths.length/sequence.frames.length>=.5?median(lengths):null;
}
/** Equal weight per recording. The final recording is never used for fitting. */
export function fitGeometry(sequences:readonly SessionSequence[]){
 assertComparable(sequences);
 const train=sequences.slice(0,-1),held=sequences[sequences.length-1];
 return envelopeSegments.map(segment=>{
  const lengths=train.map(s=>segmentMedian(s,segment.from,segment.to)).filter((x):x is number=>x!==null);
  const fitted=lengths.length>=2?median(lengths):null;
  const heldout=segmentMedian(held,segment.from,segment.to);
  return {id:segment.id,trainingSupport:lengths.length,trainingSessions:train.length,fitted,heldout,
   trainingMad:fitted===null?null:median(lengths.map(n=>Math.abs(n-fitted))),
   relativeResidual:fitted===null||heldout===null?null:Math.abs(heldout-fitted)/fitted};
 });
}
const triples:readonly [Joint,Joint,Joint][]=[
 ['leftHip','leftKnee','leftAnkle'],['rightHip','rightKnee','rightAnkle'],
 ['leftShoulder','leftElbow','leftWrist'],['rightShoulder','rightElbow','rightWrist']
];
export function poseVector(pose:SessionPose):number[]|null{
 const values:number[]=[];
 for(const [a,b,c] of triples){
  const x=pose[a],y=pose[b],z=pose[c];
  if(!x||!y||!z)return null;
  try{const angle=jointAngle(x,y,z);if(!Number.isFinite(angle))return null;values.push(angle/180);}catch{return null;}
 }
 return values;
}
export type PosePoint={sessionId:string;artifactId:string;offsetMs:number;vector:number[]};
export function posePoints(sequence:SessionSequence):PosePoint[]{
 // Deterministic cap for browser work; no interpolation or claim of time-uniform sampling.
 const stride=Math.max(1,Math.ceil(sequence.frames.length/300));
 return sequence.frames.flatMap((f,i)=>{
  if(i%stride!==0)return [];
  const vector=poseVector(f.joints);
  return vector?[{sessionId:sequence.sessionId,artifactId:sequence.artifactId,offsetMs:f.offsetMs,vector}]:[];
 });
}
export function crossSessionNeighbors(sequences:readonly SessionSequence[],query:PosePoint,limit=5){
 assertComparable(sequences);
 const held=sequences[sequences.length-1];
 const actual=posePoints(held).find(p=>p.offsetMs===query.offsetMs&&p.artifactId===query.artifactId&&p.sessionId===query.sessionId);
 if(!actual)throw new Error('Query must be an available held-out pose');
 if(!Number.isInteger(limit)||limit<1||limit>20)throw new Error('Invalid retrieval limit');
 return sequences.slice(0,-1).flatMap(posePoints).map(point=>({point,distance:Math.hypot(...point.vector.map((v,i)=>v-actual.vector[i]))}))
  .sort((a,b)=>a.distance-b.distance||a.point.sessionId.localeCompare(b.point.sessionId)||a.point.offsetMs-b.point.offsetMs).slice(0,limit);
}
