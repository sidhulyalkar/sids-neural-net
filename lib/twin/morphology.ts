import {envelopeSegments,segmentGeometry} from './envelope';
import type {PoseSequence} from './poseReplay';
function median(values:readonly number[]){
 const sorted=[...values].sort((a,b)=>a-b),middle=Math.floor(sorted.length/2);
 return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;
}
/** Descriptive model-space segment consistency. Not anthropometric reconstruction. */
export function segmentConsistency(sequence:PoseSequence){
 return envelopeSegments.map(segment=>{
  const lengths=sequence.frames.flatMap(frame=>{
   const a=frame.joints[segment.from],b=frame.joints[segment.to];
   const g=a&&b?segmentGeometry(a,b):null;
   return g?[g.length]:[];
  });
  const count=lengths.length,coverage=count/sequence.frames.length;
  if(count<5||coverage<.5)return {id:segment.id,count,coverage,medianLength:null,mad:null,relativeMad:null};
  const center=median(lengths),mad=median(lengths.map(n=>Math.abs(n-center)));
  return {id:segment.id,count,coverage,medianLength:center,mad,relativeMad:mad/center};
 });
}
