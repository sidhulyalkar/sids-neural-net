import {z} from 'zod';
export const activities=['work','rest','dog-walk','exercise','outdoor-exploration','other'] as const;
export const periods=['morning','midday','afternoon','evening'] as const;
export type Activity=typeof activities[number];
export type Period=typeof periods[number];
const DaySchema=z.object({day:z.number().int().min(0).max(3650),dayType:z.enum(['weekday','weekend']),slots:z.object({morning:z.enum(activities).nullable(),midday:z.enum(activities).nullable(),afternoon:z.enum(activities).nullable(),evening:z.enum(activities).nullable()}).strict()}).strict();
export const ActivityHistorySchema=z.object({schemaVersion:z.literal(1),visibility:z.literal('private-local'),days:z.array(DaySchema).max(366)}).strict().superRefine((h,ctx)=>{
 if(h.days.some((d,i)=>i>0&&d.day<=h.days[i-1].day))ctx.addIssue({code:'custom',message:'Days must be unique and in collection order'});
});
export type Day=z.infer<typeof DaySchema>;
export type History=z.infer<typeof ActivityHistorySchema>;
export type Context={dayType:Day['dayType'];period:Period;previous:Activity|null};
type Example={context:Context;activity:Activity};
function examples(days:readonly Day[]):Example[]{
 return days.flatMap(d=>periods.flatMap((period,i)=>{
  const activity=d.slots[period];
  return activity===null?[]:[{context:{dayType:d.dayType,period,previous:i===0?null:d.slots[periods[i-1]]},activity}];
 }));
}
function distribution(rows:readonly Example[]){
 const counts=activities.map(activity=>({activity,count:rows.filter(r=>r.activity===activity).length}));
 return counts.map(({activity,count})=>({activity,probability:(count+1)/(rows.length+activities.length)})).sort((a,b)=>b.probability-a.probability||a.activity.localeCompare(b.activity));
}
export function predictActivity(days:readonly Day[],context:Context){
 const rows=examples(days),matching=rows.filter(r=>r.context.dayType===context.dayType&&r.context.period===context.period);
 const transition=context.previous===null?[]:matching.filter(r=>r.context.previous===context.previous);
 const selected=transition.length>=3?transition:matching;
 const support=selected.length;
 return {support,method:transition.length>=3?'context-and-previous':'context-only',distribution:distribution(selected),abstain:support<3};
}
export function evaluateActivity(days:readonly Day[]){
 if(days.length<5)return null;
 const folds=days.slice(-3).flatMap((d,j)=>{
  const train=days.slice(0,days.length-3+j),base=distribution(examples(train));
  return examples([d]).map(row=>{
   const prediction=predictActivity(train,row.context);
   const probability=prediction.distribution.find(p=>p.activity===row.activity)!.probability;
   const baseline=base.find(p=>p.activity===row.activity)!.probability;
   return {covered:!prediction.abstain,loss:-Math.log(probability),baseline:-Math.log(baseline),correct:prediction.distribution[0].activity===row.activity};
  });
 });
 const scored=folds.filter(f=>f.covered),n=scored.length;
 return {eligible:folds.length,scored:n,logLoss:n?scored.reduce((s,f)=>s+f.loss,0)/n:null,baselineLogLoss:n?scored.reduce((s,f)=>s+f.baseline,0)/n:null,accuracy:n?scored.filter(f=>f.correct).length/n:null};
}
export function demoHistory():History{
 return ActivityHistorySchema.parse({schemaVersion:1,visibility:'private-local',days:Array.from({length:14},(_,day)=>{
  const weekend=day%7>=5;
  return {day,dayType:weekend?'weekend':'weekday',slots:{morning:weekend?'exercise':'dog-walk',midday:weekend?'outdoor-exploration':'work',afternoon:day%4===0?null:weekend?'dog-walk':'work',evening:day%3===0?'exercise':'rest'}};
 })});
}
