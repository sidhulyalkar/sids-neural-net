import {defaultProtocol,uniform,type Protocol} from './neural';
export type SessionCondition='open-v1'|'concealed-v1'|'synthetic-v1';
export function collectionProtocol(seed:number):Protocol{
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Invalid collection seed');
 return {...defaultProtocol,seed,reversal:20+Math.floor(uniform(seed,0,17)*21)};
}
export function matchesCollectionProtocol(protocol:Protocol){
 if(!Number.isInteger(protocol.seed)||protocol.seed<0||protocol.seed>4294967295)return false;
 const expected=collectionProtocol(protocol.seed);
 return protocol.trials===expected.trials&&protocol.high===expected.high&&protocol.reversal===expected.reversal;
}
export function expectedReward(protocol:Protocol,index:number,choice:0|1):0|1{
 const rewardA=index<protocol.reversal?protocol.high:1-protocol.high;
 return uniform(protocol.seed,index,1+choice)<(choice===0?rewardA:1-rewardA)?1:0;
}
export function sameCondition(sessions:readonly {condition?:SessionCondition}[]){
 const kinds=new Set(sessions.map(s=>s.condition??'open-v1'));
 if(kinds.size!==1)throw Error('Do not combine open demonstrations, concealed collection sessions and synthetic sessions');
 return sessions[0]?.condition??'open-v1';
}
