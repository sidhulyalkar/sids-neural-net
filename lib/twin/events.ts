import { z } from 'zod';

export const sources = ['motionos','woof','adventure-klip','iland'] as const;
export type Source = typeof sources[number];
const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/);
const ms = z.number().int().min(0).max(86400000);
export const kinds = ['balance-correction','recall','media-event','disc-throw'] as const;
export const sourceKind = {'motionos':'balance-correction','woof':'recall','adventure-klip':'media-event','iland':'disc-throw'} as const;
export const EventSchema = z.object({
  schemaVersion:z.literal(1), source:z.enum(sources), id, sessionId:id,
  kind:z.enum(kinds), startMs:ms, endMs:ms,
  timebase:z.literal('session-relative-ms'),
  evidence:z.object({kind:z.enum(['synthetic','reviewed-observation','model-estimate']), artifactId:id, version:id}).strict(),
  // Separate feature spaces by source and version. No cross-source cosine comparisons.
  featureSpace:z.enum(['motionos-v1','woof-v1','adventure-klip-v1','iland-v1']),
  // Source-specific normalized features; not physiological measurements.
  features:z.tuple([z.number().min(0).max(1),z.number().min(0).max(1)]),
  // Relative samples only; no coordinates, media URLs, or wall-clock times.
  samples:z.array(z.object({offsetMs:ms,value:z.number().min(0).max(1)}).strict()).min(2).max(128),
}).strict().superRefine((e,ctx)=>{
  const fail=(message:string)=>ctx.addIssue({code:'custom',message});
  if(e.kind!==sourceKind[e.source] || e.featureSpace!==e.source+'-v1') fail('Source, event type and feature space must agree');
  if(e.endMs<=e.startMs) fail('Invalid event interval');
  if(e.samples[0]?.offsetMs!==0 || e.samples.at(-1)?.offsetMs!==e.endMs-e.startMs) fail('Samples must cover the event interval');
  if(e.samples.some((s,i)=>i>0&&s.offsetMs<=e.samples[i-1].offsetMs)) fail('Samples must be strictly ordered');
});
export type TwinEvent=z.infer<typeof EventSchema>;
// This boundary accepts only synthetic examples for public display until an audited approval pipeline exists.
export const DemoBundleSchema=z.object({schemaVersion:z.literal(1),events:z.array(EventSchema).max(1000)}).strict().superRefine((bundle,ctx)=>{
  const seen=new Set<string>();
  for(const e of bundle.events){
    const key=e.source+':'+e.id;
    if(seen.has(key)) ctx.addIssue({code:'custom',message:'Duplicate event identity'});
    seen.add(key);
    if(e.evidence.kind!=='synthetic') ctx.addIssue({code:'custom',message:'Real evidence cannot enter the public demonstration'});
  }
});
export const featureNames:Record<Source,readonly [string,string]> = {
  motionos:['Correction magnitude','Recovery duration'],
  woof:['Initial separation','Re-engagement duration'],
  'adventure-klip':['Visual change','Temporal coverage'],
  iland:['Throw power','Aim deviation'],
};
export function normalizeDemoEvent(source:Source, input:unknown):TwinEvent{
  const event=EventSchema.parse(input);
  if(event.source!==source||event.evidence.kind!=='synthetic') throw new Error('Source mismatch or non-demo evidence');
  return event;
}
export const demoEvents=DemoBundleSchema.parse({schemaVersion:1,events:sources.flatMap((source,i)=>
  Array.from({length:6},(_,j)=>{
    const duration=1500+j*500+i*250;
    const a=(j+1)/8, c=((j*3+i)%7+1)/8;
    return normalizeDemoEvent(source,{schemaVersion:1,source,id:source+'-'+(j+1),sessionId:source+'-demo-session',kind:sourceKind[source],startMs:j*6000,endMs:j*6000+duration,timebase:'session-relative-ms',
      evidence:{kind:'synthetic',artifactId:source+'-fixture',version:'v1'},featureSpace:source+'-v1',features:[a,c],
      samples:[{offsetMs:0,value:.1},{offsetMs:Math.floor(duration/3),value:a},{offsetMs:Math.floor(duration*2/3),value:c},{offsetMs:duration,value:.1}]});
  })
)}).events;
export function eventKey(e:TwinEvent){return e.source+':'+e.id;}
export function neighbors(event:TwinEvent, events:readonly TwinEvent[], limit=3){
  return events.filter(e=>e.featureSpace===event.featureSpace&&e.evidence.kind===event.evidence.kind&&eventKey(e)!==eventKey(event))
    .map(e=>({event:e,distance:Math.hypot(e.features[0]-event.features[0],e.features[1]-event.features[1])}))
    .sort((a,b)=>a.distance-b.distance||eventKey(a.event).localeCompare(eventKey(b.event))).slice(0,limit);
}
export function sessionTrajectory(event:TwinEvent, events:readonly TwinEvent[]){
  return events.filter(e=>e.source===event.source&&e.sessionId===event.sessionId&&e.featureSpace===event.featureSpace&&e.evidence.kind===event.evidence.kind)
    .sort((a,b)=>a.startMs-b.startMs||eventKey(a).localeCompare(eventKey(b)));
}
