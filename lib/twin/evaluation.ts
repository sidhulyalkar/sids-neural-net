import {SessionSchema,fitSessions,type Session} from './calibration';
export function repeatProbability(train:readonly Session[]){
 let repeated=0,total=0;
 for(const s of train)for(let i=1;i<s.trials.length;i++){total++;if(s.trials[i].choice===s.trials[i-1].choice)repeated++;}
 return (repeated+1)/(total+2);
}
export function evaluateRepeat(s:Session,repeat:number){
 if(!Number.isFinite(repeat)||repeat<=0||repeat>=1)throw new RangeError('Invalid repetition probability');
 let loss=0,brier=0;
 for(let i=0;i<s.trials.length;i++){
  const p=i===0?.5:s.trials[i-1].choice===0?repeat:1-repeat;
  const y=s.trials[i].choice===0?1:0;
  loss-=Math.log(y?p:1-p);brier+=(p-y)**2;
 }
 return {logLoss:loss/s.trials.length,brier:brier/s.trials.length,trials:s.trials.length};
}
export function rollingEvaluation(input:unknown[]){
 if(input.length<5||input.length>20)throw new Error('Provide 5–20 sessions for three prospective-style folds');
 const sessions=input.map(s=>SessionSchema.parse(s));
 if(new Set(sessions.map(s=>s.protocol.seed)).size!==sessions.length)throw new Error('Use distinct seeds');
 const folds=sessions.slice(-3).map((s,j)=>{
  const index=sessions.length-3+j,train=sessions.slice(0,index);
  const fit=fitSessions([...train,s]);
  const repeat=repeatProbability(train);
  const repetition=evaluateRepeat(s,repeat);
  return {sessionIndex:index+1,trainSessions:train.length,policy:fit.policy,fitted:fit.test,chance:fit.chance,fixed:fit.fixed,repetition,repeatProbability:repeat};
 });
 const keys=['fitted','chance','fixed','repetition'] as const;
 const total=folds.reduce((n,f)=>n+f.fitted.trials,0);
 const pooled=keys.map(model=>({model,logLoss:folds.reduce((n,f)=>n+f[model].logLoss*f[model].trials,0)/total,brier:folds.reduce((n,f)=>n+f[model].brier*f[model].trials,0)/total}));
 const wins=folds.filter(f=>f.fitted.logLoss<Math.min(f.chance.logLoss,f.fixed.logLoss,f.repetition.logLoss)).length;
 return {folds,pooled,heldOutTrials:total,wins,publication:'not-qualified' as const};
}
