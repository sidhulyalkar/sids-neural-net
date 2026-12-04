import {z} from 'zod';
import {BundleSchema,ObservationSchema,mergeObservations,observationKey,type Observation} from './observations';
const KeySchema=z.object({source:z.enum(['motionos','woof','adventure-klip','iland']),id:z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/)}).strict();
export type WithdrawnKey=z.infer<typeof KeySchema>;
export const RegistrySchema=z.object({schemaVersion:z.literal(2),visibility:z.literal('private-local'),observations:z.array(ObservationSchema).max(1000),withdrawn:z.array(KeySchema).max(1000)}).strict();
export type Registry=z.infer<typeof RegistrySchema>;
export const emptyRegistry:Registry={schemaVersion:2,visibility:'private-local',observations:[],withdrawn:[]};
const key=(o:WithdrawnKey)=>o.source+':'+o.id;
export function mergeRegistry(old:Registry,input:unknown):Registry{
 const v1=BundleSchema.safeParse(input);
 const incoming=v1.success?{observations:v1.data.observations,withdrawn:[]}:RegistrySchema.parse(input);
 const excluded=new Map([...old.withdrawn,...incoming.withdrawn].map(o=>[key(o),o]));
 if(excluded.size>1000)throw new Error('Local withdrawal capacity exceeded');
 const observations=mergeObservations(old.observations.filter(o=>!excluded.has(observationKey(o))),{
  schemaVersion:1,observations:incoming.observations.filter(o=>!excluded.has(observationKey(o)))
 });
 return RegistrySchema.parse({schemaVersion:2,visibility:'private-local',observations,withdrawn:[...excluded.values()]});
}
export function withdrawObservation(registry:Registry,observation:Observation):Registry{
 if(!registry.observations.some(o=>observationKey(o)===observationKey(observation)))throw new Error('Observation is not present');
 return mergeRegistry(registry,{schemaVersion:2,visibility:'private-local',observations:[],withdrawn:[{source:observation.source,id:observation.id}]});
}
