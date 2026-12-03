import {GROVE_HALFPIPE as H,HALFPIPE_LIP} from './groveHalfpipe';
import {SEA_SURFACE} from './model';
export const OCEAN_RAIL_LENGTH=24;
export function oceanRailPoint(side:1|-1,distance:number){
 const d=Math.max(0,Math.min(OCEAN_RAIL_LENGTH,distance)),norm=Math.hypot(24,4);
 return {x:H.center.x-HALFPIPE_LIP-d*24/norm,z:H.center.z+side*(H.halfWidth-.8+d*4/norm),y:H.baseY+H.height+.15};
}
export type OceanBalance={side:1|-1;phase:'riding'|'falling'|'done';distance:number;stability:number;age:number;last:'a'|'d'|null;fallTime:number;reason:string};
export const beginOceanBalance=(side:1|-1):OceanBalance=>({side,phase:'riding',distance:0,stability:1,age:0,last:null,fallTime:0,reason:''});
export function oceanBalanceKey(s:OceanBalance,key:'a'|'d',repeat=false):OceanBalance{
 if(s.phase!=='riding'||repeat)return s;
 if(s.last===key)return {...s,phase:'falling',reason:'Repeated '+key.toUpperCase()};
 return {...s,last:key,stability:Math.min(1,s.stability+.24)};
}
export function stepOceanBalance(s:OceanBalance,dt:number):OceanBalance{
 if(!Number.isFinite(dt)||dt<=0||s.phase==='done')return s;
 const h=Math.min(.05,dt);
 if(s.phase==='falling'){
  const fallTime=s.fallTime+h;
  return {...s,fallTime,phase:oceanBalancePose({...s,fallTime}).y<=SEA_SURFACE-.42?'done':'falling'};
 }
 const age=s.age+h,stability=Math.max(0,s.stability-(age>.8?h*.65:0));
 const distance=Math.min(OCEAN_RAIL_LENGTH,s.distance+4*h);
 if(distance>=OCEAN_RAIL_LENGTH)return {...s,age,distance,stability,phase:'falling',reason:'Rail completed'};
 return {...s,age,distance,stability,phase:stability===0?'falling':'riding',reason:stability===0?'Lost balance':''};
}
export function oceanBalancePose(s:OceanBalance){
 const p=oceanRailPoint(s.side,s.distance);
 if(s.phase!=='riding'){p.x-=Math.min(2,s.fallTime*3);p.y-=6*s.fallTime*s.fallTime;}
 return p;
}
