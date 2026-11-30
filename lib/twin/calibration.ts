import { z } from 'zod';
import { initialState, probabilityA, defaultPolicy, simulate, validateProtocol, type Policy, type Protocol, type State } from './neural';

import {matchesCollectionProtocol,expectedReward,sameCondition} from './collectionProtocol';

const ProtocolSchema=z.object({trials:z.number().int().min(20).max(500),high:z.number().min(.5).max(1),reversal:z.number().int().min(1),seed:z.number().int().min(0).max(4294967295)}).strict();
const TrialSchema=z.object({index:z.number().int().min(0),choice:z.union([z.literal(0),z.literal(1)]),reward:z.union([z.literal(0),z.literal(1)]),elapsedMs:z.number().min(0).max(86400000)}).strict();
export const SessionSchema=z.object({
 schemaVersion:z.literal(1),task:z.literal('probabilistic-reversal-demo'),timing:z.string().max(160),condition:z.enum(['open-v1','concealed-v1','synthetic-v1']).optional(),protocol:ProtocolSchema,
 referencePolicy:z.object({learningRate:z.number().min(0).max(1),sensitivity:z.number().min(0).max(20),perseveration:z.number().min(-5).max(5)}).strict(),
 trials:z.array(TrialSchema).max(500),completed:z.literal(true),
}).strict().superRefine((s,ctx)=>{
 if(s.trials.length!==s.protocol.trials||s.protocol.reversal>=s.protocol.trials||s.trials.some((t,i)=>t.index!==i))ctx.addIssue({code:'custom',message:'Incomplete or invalid ordered session'});
 if(s.condition==='concealed-v1'&&(!matchesCollectionProtocol(s.protocol)||s.trials.some(t=>t.reward!==expectedReward(s.protocol,t.index,t.choice))))ctx.addIssue({code:'custom',message:'Concealed session protocol or recorded rewards do not match the deterministic task'});
});
export type Session=z.infer<typeof SessionSchema>;
export function evaluate(sessions:readonly Session[],policy:Policy){
 let loss=0,brier=0,n=0;
 for(const s of sessions){
  let state:State={...initialState};
  for(const trial of s.trials){
   const p=probabilityA(state,policy), y=trial.choice===0?1:0;
   loss-=Math.log(Math.max(1e-12,y?p:1-p)); brier+=(p-y)**2;n++;
   const error=trial.reward-(trial.choice===0?state.qa:state.qb);
   state={qa:state.qa+(trial.choice===0?policy.learningRate*error:0),qb:state.qb+(trial.choice===1?policy.learningRate*error:0),previous:trial.choice};
  }
 }
 if(!n)throw new Error('No trials');
 return {logLoss:loss/n,brier:brier/n,trials:n};
}
export function fitSessions(input:unknown[]){
 if(input.length<3||input.length>20)throw new Error('Provide 3–20 completed sessions in collection order');
 const sessions=input.map(x=>SessionSchema.parse(x));
 if(new Set(sessions.map(s=>s.protocol.seed)).size!==sessions.length)throw new Error('Use distinct seeds for independent sessions');
 const condition=sameCondition(sessions);
 const train=sessions.slice(0,-1), heldout=sessions.slice(-1);
 let best=defaultPolicy, bestLoss=Infinity;
 for(const learningRate of [.05,.15,.25,.4,.6,.8])for(const sensitivity of [0,1,2,4,6,8,12])for(const perseveration of [-1,0,1,2]){
  const p={learningRate,sensitivity,perseveration}, loss=evaluate(train,p).logLoss;
  if(loss<bestLoss){best=p;bestLoss=loss;}
 }
 const test=evaluate(heldout,best), chance=evaluate(heldout,{learningRate:0,sensitivity:0,perseveration:0}), fixed=evaluate(heldout,defaultPolicy);
 return {condition,policy:best,train:evaluate(train,best),test,chance,fixed,trainSessions:train.length,testSessions:heldout.length,
  beatsBaselines:test.logLoss<Math.min(chance.logLoss,fixed.logLoss),publication:'not-qualified' as const};
}
export function syntheticSessions(count:4|5=4):Session[]{
 const policy={learningRate:.6,sensitivity:8,perseveration:1};
 return [101,102,103,104,105].slice(0,count).map(seed=>{
  const protocol={trials:100,high:.8,reversal:50,seed};
  return {schemaVersion:1,task:'probabilistic-reversal-demo',timing:'synthetic; no measured reaction times',condition:'synthetic-v1',protocol,referencePolicy:policy,completed:true,
   trials:simulate(protocol,policy).map(t=>({index:t.index,choice:t.choice,reward:t.reward,elapsedMs:0}))};
 });
}
// A closed domain for the public demonstration; no arbitrary prompts or uploaded data.
export function publicSimulation(protocol:Protocol,policy:Policy=defaultPolicy){
 validateProtocol(protocol,policy);
 if(protocol.trials<20||protocol.trials>200||protocol.high<.6||protocol.high>.9)throw new RangeError('Outside supported demonstration domain');
 return {schemaVersion:1,model:'synthetic-q-learning-v1',evidence:'illustrative',personalized:false,protocol,policy,trials:simulate(protocol,policy)};
}
