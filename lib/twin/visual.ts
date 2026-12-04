import type {Joint,Vec3} from './body';
export type BodyFocus='all'|'trunk'|'arms'|'legs';
export const bodyFocusOptions=[{id:'all',label:'Whole body'},{id:'trunk',label:'Trunk and head'},{id:'arms',label:'Upper limbs'},{id:'legs',label:'Lower limbs'}] as const;
export function jointFocus(joint:Joint):Exclude<BodyFocus,'all'>{
 if(/Shoulder|Elbow|Wrist/.test(joint))return 'arms';
 if(/Hip|Knee|Ankle/.test(joint))return 'legs';
 return 'trunk';
}
export function segmentEmphasis(a:Joint,b:Joint,focus:BodyFocus){
 return focus==='all'||jointFocus(a)===focus||jointFocus(b)===focus;
}
/** Orthographic reference projection, not an actual calibrated camera. */
export function projectReference(p:Vec3,azimuth:number):[number,number]{
 const a=azimuth*Math.PI/180;
 return [200+(p[0]*Math.cos(a)+p[2]*Math.sin(a))*158,345-p[1]*158];
}
