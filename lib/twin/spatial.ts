import {uniform} from './neural';
export type SpatialTrial={index:number;targets:number[];load:number};
export type SpatialResponse={index:number;selected:number[]};
export function spatialProtocol(seed:number):SpatialTrial[]{
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw new RangeError('Invalid seed');
 const loads=[2,3,4,5,2,3,4,5,2,3,4,5];
 return loads.map((load,index)=>({index,load,targets:Array.from({length:16},(_,i)=>i)
 .sort((a,b)=>uniform(seed,index,a)-uniform(seed,index,b)||a-b).slice(0,load).sort((a,b)=>a-b)}));
}
export function spatialScore(seed:number,rows:readonly SpatialResponse[]){
 const protocol=spatialProtocol(seed);
 if(rows.length>protocol.length)throw new Error('Too many trials');
 const trials=rows.map((r,i)=>{
  const t=protocol[i];
  if(r.index!==i||r.selected.length!==t.load||new Set(r.selected).size!==t.load||r.selected.some(v=>!Number.isInteger(v)||v<0||v>=16))throw new Error('Invalid spatial response');
  const hits=r.selected.filter(v=>t.targets.includes(v)).length;
  return {index:i,load:t.load,hits,exact:hits===t.load,chanceHits:t.load*t.load/16};
 });
 return {trials,completed:rows.length===protocol.length,byLoad:[2,3,4,5].map(load=>{
  const group=trials.filter(t=>t.load===load);
  return {load,count:group.length,exact:group.filter(t=>t.exact).length,meanHits:group.length?group.reduce((s,t)=>s+t.hits,0)/group.length:null,chanceHits:load*load/16};
 })};
}
