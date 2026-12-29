import {coastlineX,eastCoastlineX,SEA_SURFACE} from './model';
/** Three northeast mantas and two companions visible beside the skate coast. */
export const COASTAL_RAY_COUNT=5;
export function coastalRaySample(index:number,time:number){
 const northeast=index<3,phase=index*2.1;
 const raw=(t:number)=>{
  const a=t*.075+phase,z=(northeast?65:49)+Math.sin(a)*(northeast?5:4);
  return {x:northeast?eastCoastlineX(z)+8+Math.cos(a)*3:coastlineX(z)-14-Math.cos(a)*3,z};
 };
 const p=raw(time),before=raw(time-.01),after=raw(time+.01);
 return {...p,y:SEA_SURFACE-.9-Math.sin(time*.12+phase)*.12,
  yaw:Math.atan2(after.x-before.x,after.z-before.z),bank:Math.sin(time*.8+phase)*.045};
}
