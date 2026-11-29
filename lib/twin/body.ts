export type Vec3=[number,number,number];
export const jointNames=['pelvis','chest','head','leftShoulder','leftElbow','leftWrist','rightShoulder','rightElbow','rightWrist','leftHip','leftKnee','leftAnkle','rightHip','rightKnee','rightAnkle'] as const;
export type Joint=typeof jointNames[number];
export type Pose=Record<Joint,Vec3>;
export const segments:readonly [Joint,Joint][]=[['pelvis','chest'],['chest','head'],['chest','leftShoulder'],['leftShoulder','leftElbow'],['leftElbow','leftWrist'],['chest','rightShoulder'],['rightShoulder','rightElbow'],['rightElbow','rightWrist'],['pelvis','leftHip'],['leftHip','leftKnee'],['leftKnee','leftAnkle'],['pelvis','rightHip'],['rightHip','rightKnee'],['rightKnee','rightAnkle']];
export function referencePose(crouch:number,lean:number):Pose{
 if(!Number.isFinite(crouch)||crouch<0||crouch>1||!Number.isFinite(lean)||Math.abs(lean)>1)throw new RangeError('Invalid pose controls');
 // Analytic rigid-segment demonstration in arbitrary normalized units.
 const hipY=1.1-.55*(1-Math.cos(crouch*.95))-.55*(1-Math.cos(crouch*.6));
 const kneeY=.05+.55*Math.cos(crouch*.6);
 const kneeZ=.55*Math.sin(crouch*.6),hipZ=kneeZ-.55*Math.sin(crouch*.95);
 const angle=lean*.32, chestX=.52*Math.sin(angle),chestY=hipY+.52*Math.cos(angle);
 return {pelvis:[0,hipY,hipZ],chest:[chestX,chestY,hipZ],head:[chestX+.25*Math.sin(angle),chestY+.25*Math.cos(angle),hipZ],
 leftShoulder:[chestX-.23,chestY,hipZ],leftElbow:[chestX-.48,chestY-.18,hipZ],leftWrist:[chestX-.72,chestY-.12,hipZ],
 rightShoulder:[chestX+.23,chestY,hipZ],rightElbow:[chestX+.48,chestY-.18,hipZ],rightWrist:[chestX+.72,chestY-.12,hipZ],
 leftHip:[-.14,hipY,hipZ],leftKnee:[-.14,kneeY,kneeZ],leftAnkle:[-.14,.05,0],
 rightHip:[.14,hipY,hipZ],rightKnee:[.14,kneeY,kneeZ],rightAnkle:[.14,.05,0]};
}
export function jointAngle(a:Vec3,b:Vec3,c:Vec3):number{
 const u=a.map((v,i)=>v-b[i]),v=c.map((n,i)=>n-b[i]);
 const denom=Math.hypot(...u)*Math.hypot(...v);
 if(!denom)throw new RangeError('Degenerate joint');
 return Math.acos(Math.max(-1,Math.min(1,u.reduce((s,n,i)=>s+n*v[i],0)/denom)))*180/Math.PI;
}
