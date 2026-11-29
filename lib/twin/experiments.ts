import {uniform} from './neural';
export type DiscountTrial={index:number;immediate:number;delayed:number;days:number};
export type DiscountResponse=DiscountTrial&{choice:'now'|'later'};
export function discountProtocol(seed:number):DiscountTrial[]{
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw new RangeError('Invalid seed');
 const base=[1,7,30,90].flatMap(days=>[10,25,40,55,70,85].map(immediate=>({immediate,delayed:100,days})));
 return base.map((t,i)=>({t,sort:uniform(seed,i,0)})).sort((a,b)=>a.sort-b.sort).map(({t},index)=>({...t,index}));
}
export function discountProbability(t:DiscountTrial,k:number,sensitivity:number){
 return 1/(1+Math.exp(-sensitivity*(t.delayed/(1+k*t.days)-t.immediate)/100));
}
export function fitDiscount(rows:readonly DiscountResponse[],seed:number){
 const expected=discountProtocol(seed);
 if(rows.length!==expected.length||rows.some((r,i)=>r.index!==i||r.days!==expected[i].days||r.immediate!==expected[i].immediate||r.delayed!==expected[i].delayed||(r.choice!=='now'&&r.choice!=='later')))throw new Error('Incomplete or invalid protocol');
 const grid=[0,.001,.003,.01,.03,.1,.3,1];
 const losses=grid.map(k=>({k,loss:rows.reduce((sum,t)=>{const p=discountProbability(t,k,8);return sum-Math.log(Math.max(1e-12,t.choice==='later'?p:1-p));},0)/rows.length})).sort((a,b)=>a.loss-b.loss);
 return {k:losses[0].k,trainingLoss:losses[0].loss,grid:losses,validated:false as const};
}
