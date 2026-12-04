import { z } from 'zod';
const id=z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const num=z.number().finite();
const common={schemaVersion:z.literal(1),id,sessionId:id,artifactId:id,revision:z.number().int().min(1),visibility:z.literal('private-local')};
export const ObservationSchema=z.discriminatedUnion('kind',[
 z.object({...common,source:z.literal('iland'),kind:z.literal('disc-command'),evidence:z.literal('input-command'),power:num.min(0).max(100),aimOffset:num.min(-360).max(360),loft:num.min(-90).max(90),hole:z.number().int().min(0).max(8)}).strict(),
 z.object({...common,source:z.literal('motionos'),kind:z.literal('balance-window'),evidence:z.literal('reviewed-observation'),startMs:z.number().int().nonnegative(),endMs:z.number().int().positive(),correctionDegrees:num.min(0).max(180),recoveryMs:num.nonnegative().nullable()}).strict(),
 z.object({...common,source:z.literal('woof'),kind:z.literal('recall-opportunity'),evidence:z.literal('reviewed-observation'),outcome:z.enum(['returned','not-returned','unknown']),latencyMs:num.nonnegative().nullable(),initialDistanceM:num.nonnegative().nullable()}).strict(),
 z.object({...common,source:z.literal('adventure-klip'),kind:z.literal('reviewed-clip'),evidence:z.literal('reviewed-observation'),startMs:z.number().int().nonnegative(),endMs:z.number().int().positive(),assetDurationMs:z.number().int().positive(),activity:z.enum(['ski','bike','snorkel','walk','other','unknown'])}).strict(),
]).superRefine((o,ctx)=>{
 if('startMs'in o&&(o.endMs<=o.startMs||('assetDurationMs'in o&&o.endMs>o.assetDurationMs)))ctx.addIssue({code:'custom',message:'Invalid interval'});
 if(o.kind==='recall-opportunity'&&o.outcome!=='returned'&&o.latencyMs!==null)ctx.addIssue({code:'custom',message:'Return latency requires observed return'});
 if(o.kind==='balance-window'&&o.recoveryMs!==null&&o.recoveryMs>o.endMs-o.startMs)ctx.addIssue({code:'custom',message:'Recovery outside observed window'});
});
export type Observation=z.infer<typeof ObservationSchema>;
export const BundleSchema=z.object({schemaVersion:z.literal(1),observations:z.array(ObservationSchema).max(1000)}).strict();
export const observationKey=(o:Observation)=>o.source+':'+o.id;
export function mergeObservations(old:readonly Observation[],input:unknown):Observation[]{
 const next=BundleSchema.parse(input).observations;
 const map=new Map(old.map(o=>[observationKey(o),o]));
 for(const o of next){
  const key=observationKey(o), prior=map.get(key);
  if(prior){
   if(prior.sessionId!==o.sessionId||prior.artifactId!==o.artifactId||prior.kind!==o.kind)throw new Error('Identity cannot change across revisions');
   if(prior.revision>o.revision)continue;
   if(prior.revision===o.revision&&JSON.stringify(prior)!==JSON.stringify(o))throw new Error('Conflicting equal revision');
  }
  map.set(key,o);
 }
 if(map.size>1000)throw new Error('Local registry capacity exceeded');
 return [...map.values()];
}
export function discCommand(shot:{power:number;aimOffset:number;loft:number},hole:number,idValue:string,sessionId:string):Observation{
 return ObservationSchema.parse({schemaVersion:1,id:idValue,sessionId,artifactId:'iland-disc-command-v1',revision:1,visibility:'private-local',source:'iland',kind:'disc-command',evidence:'input-command',power:shot.power,aimOffset:shot.aimOffset,loft:shot.loft,hole});
}
export function recallSummary(rows:readonly Observation[]){
 const recalls=rows.filter((o):o is Extract<Observation,{kind:'recall-opportunity'}>=>o.kind==='recall-opportunity');
 const returned=recalls.filter(o=>o.outcome==='returned').length;
 const known=recalls.filter(o=>o.outcome!=='unknown').length;
 return {returned,known,unknown:recalls.length-known,rate:known?returned/known:null};
}
