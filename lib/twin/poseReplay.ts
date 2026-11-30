import {z} from 'zod';
import {jointNames,jointAngle,referencePose,type Joint,type Pose,type Vec3} from './body';
const id=z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const vec=z.tuple([z.number().min(-20).max(20),z.number().min(-20).max(20),z.number().min(-20).max(20)]);
export const PoseSequenceSchema=z.object({
 schemaVersion:z.literal(1),visibility:z.literal('private-local'),sessionId:id,artifactId:id,
 evidence:z.enum(['illustrative','model-estimate','reviewed-reconstruction']),
 coordinateFrame:z.enum(['camera-relative-m','session-relative-m','hip-relative-m','reference-units']),
 sourceSha256:z.string().regex(/^[a-f0-9]{64}$/).optional(),
 modelVersion:id,frames:z.array(z.object({
  offsetMs:z.number().int().min(0).max(1800000),
  joints:z.partialRecord(z.enum(jointNames),vec.nullable()),
 }).strict()).min(1).max(6000),
}).strict().superRefine((s,ctx)=>{
 if(s.frames[0]?.offsetMs!==0||s.frames.some((f,i)=>i>0&&f.offsetMs<=s.frames[i-1].offsetMs))ctx.addIssue({code:'custom',message:'Frames must start at zero and be strictly ordered'});
 if(s.coordinateFrame==='reference-units'&&s.evidence!=='illustrative')ctx.addIssue({code:'custom',message:'Reference units are illustrative only'});
 if(!s.frames.some(f=>jointNames.some(j=>f.joints[j]!=null)))ctx.addIssue({code:'custom',message:'Sequence contains no available joint'});
});
export type PoseSequence=z.infer<typeof PoseSequenceSchema>;
export type SparsePose=Partial<Record<Joint,Vec3|null>>;
export function frameAt(sequence:PoseSequence,offsetMs:number,maxAgeMs=250){
 if(!Number.isFinite(offsetMs)||offsetMs<0||offsetMs>sequence.frames.at(-1)!.offsetMs)return null;
 let low=0,high=sequence.frames.length-1;
 while(low<high){const mid=Math.ceil((low+high)/2);if(sequence.frames[mid].offsetMs<=offsetMs)low=mid;else high=mid-1;}
 const f=sequence.frames[low];
 return offsetMs-f.offsetMs<=maxAgeMs?f:null;
}
export function kneeAngle(pose:SparsePose,side:'left'|'right'){
 const a=pose[side==='left'?'leftHip':'rightHip'],b=pose[side==='left'?'leftKnee':'rightKnee'],c=pose[side==='left'?'leftAnkle':'rightAnkle'];
 if(!a||!b||!c)return null;
 try{return jointAngle(a,b,c);}catch{return null;}
}
export function displayBounds(sequence:PoseSequence){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const f of sequence.frames)for(const j of jointNames){const p=f.joints[j];if(p)for(let i=0;i<3;i++){min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i]);}}
 const center:Vec3=[(min[0]+max[0])/2,min[1],(min[2]+max[2])/2];
 return {center,scale:1.8/Math.max(.2,...max.map((n,i)=>n-min[i]))};
}
export function displayPose(pose:SparsePose,bounds:ReturnType<typeof displayBounds>):Partial<Pose>{
 const result:Partial<Pose>={};
 for(const j of jointNames){const p=pose[j];if(p)result[j]=[(p[0]-bounds.center[0])*bounds.scale,(p[1]-bounds.center[1])*bounds.scale,(p[2]-bounds.center[2])*bounds.scale];}
 return result;
}
export function referenceSequence():PoseSequence{
 return PoseSequenceSchema.parse({schemaVersion:1,visibility:'private-local',sessionId:'reference-session',artifactId:'reference-crouch',evidence:'illustrative',coordinateFrame:'reference-units',modelVersion:'analytic-v1',frames:Array.from({length:81},(_,i)=>({offsetMs:i*50,joints:referencePose((1-Math.cos(i/80*2*Math.PI))/2,.2*Math.sin(i/80*2*Math.PI))}))});
}
export function videoSeekSeconds(poseMs:number,offsetMs:number,duration:number):number|null{
 if(![poseMs,offsetMs,duration].every(Number.isFinite)||duration<=0||poseMs<0)return null;
 const target=(poseMs+offsetMs)/1000;
 return target>=0&&target<=duration?target:null;
}

export function poseCoverage(sequence:PoseSequence){
 const count=sequence.frames.length;
 const joints=jointNames.map(j=>({joint:j,available:sequence.frames.filter(f=>f.joints[j]!=null).length,total:count}));
 const usable=sequence.frames.filter(f=>jointNames.some(j=>f.joints[j]!=null)).length;
 const left=sequence.frames.filter(f=>kneeAngle(f.joints,'left')!==null).length;
 const right=sequence.frames.filter(f=>kneeAngle(f.joints,'right')!==null).length;
 let largestGapMs=0;
 for(let i=1;i<count;i++)largestGapMs=Math.max(largestGapMs,sequence.frames[i].offsetMs-sequence.frames[i-1].offsetMs);
 return {count,usable,left,right,joints,largestGapMs};
}
