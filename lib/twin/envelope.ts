import type {Joint,Pose,Vec3} from './body';
export type EnvelopeSegment={id:string;from:Joint;to:Joint;radius:number;region:'trunk'|'arms'|'legs'};
export const envelopeSegments:readonly EnvelopeSegment[]=[
 {id:'torso',from:'pelvis',to:'chest',radius:.17,region:'trunk'},
 {id:'neck',from:'chest',to:'head',radius:.07,region:'trunk'},
 {id:'left-upper-arm',from:'leftShoulder',to:'leftElbow',radius:.065,region:'arms'},
 {id:'left-forearm',from:'leftElbow',to:'leftWrist',radius:.05,region:'arms'},
 {id:'right-upper-arm',from:'rightShoulder',to:'rightElbow',radius:.065,region:'arms'},
 {id:'right-forearm',from:'rightElbow',to:'rightWrist',radius:.05,region:'arms'},
 {id:'left-thigh',from:'leftHip',to:'leftKnee',radius:.10,region:'legs'},
 {id:'left-shin',from:'leftKnee',to:'leftAnkle',radius:.07,region:'legs'},
 {id:'right-thigh',from:'rightHip',to:'rightKnee',radius:.10,region:'legs'},
 {id:'right-shin',from:'rightKnee',to:'rightAnkle',radius:.07,region:'legs'},
];
export function segmentGeometry(a:Vec3,b:Vec3){
 const delta:Vec3=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];
 const length=Math.hypot(...delta);
 if(!Number.isFinite(length)||length<1e-8)return null;
 const center:Vec3=[a[0]+delta[0]/2,a[1]+delta[1]/2,a[2]+delta[2]/2];
 const direction:Vec3=[delta[0]/length,delta[1]/length,delta[2]/length];
 return {center,direction,length};
}
export function bodyEnvelope(pose:Partial<Pose>){
 return envelopeSegments.flatMap(segment=>{
  const a=pose[segment.from],b=pose[segment.to];
  const geometry=a&&b?segmentGeometry(a,b):null;
  return geometry?[{...segment,...geometry}]:[];
 });
}
