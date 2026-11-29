'use client';
import {useState} from 'react';
import {activities,periods,ActivityHistorySchema,demoHistory,predictActivity,evaluateActivity,type Day,type Activity,type Period,type History} from '@/lib/twin/activity';
import {downloadLocalJson} from '@/lib/twin/localExport';
const empty:History={schemaVersion:1,visibility:'private-local',days:[]};
const blank:Day['slots']={morning:null,midday:null,afternoon:null,evening:null};
export default function ActivityLab(){
 const [history,setHistory]=useState<History>(empty),[mode,setMode]=useState<'local'|'synthetic'>('local');
 const [dayType,setDayType]=useState<Day['dayType']>('weekday'),[slots,setSlots]=useState<Day['slots']>(blank);
 const [period,setPeriod]=useState<Period>('morning'),[previous,setPrevious]=useState<Activity|null>(null),[queryType,setQueryType]=useState<Day['dayType']>('weekday');
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 const prediction=predictActivity(history.days,{dayType:queryType,period,previous:period==='morning'?null:previous});
 const evaluation=evaluateActivity(history.days);
 async function load(file:File){
  setBusy(true);setError('');
  try{if(file.size>500000)throw Error('Maximum file size is 500 KB');const data=ActivityHistorySchema.parse(JSON.parse(await file.text()));setHistory(data);setMode('local');setSlots(blank);}
  catch(e){setError(e instanceof Error?e.message:'Invalid history');}finally{setBusy(false);}
 }
 function add(){
  const day=(history.days.at(-1)?.day??-1)+1;
  const parsed=ActivityHistorySchema.safeParse({...history,days:[...history.days,{day,dayType,slots}]});
  if(!parsed.success){setError('History limit reached. Export and clear before adding more days.');return;}
  setHistory(parsed.data);setSlots(blank);setError('');
 }
 return <div className="mt-8 space-y-5">
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Activity history</h2><p className="mt-3 text-sm text-text-secondary">Each day has four coarse labeled periods. Unknown stays unknown. No dates, locations, live tracking or automated workout access. Data is in memory until you export it.</p>
 <p className="mt-3 text-sm">{mode==='synthetic'?'Synthetic example, not personal history':'Local, user-supplied history'} · {history.days.length} days</p>
 <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={busy} className="rounded border border-cyan/50 px-3 py-2 text-sm" onClick={()=>{setHistory(demoHistory());setMode('synthetic');setError('');}}>Load synthetic example</button><button type="button" disabled={busy} className="rounded border border-white/20 px-3 py-2 text-sm" onClick={()=>{setHistory(empty);setMode('local');setSlots(blank);setError('');}}>Clear history</button><button type="button" disabled={busy||mode==='synthetic'||!history.days.length} className="rounded border border-white/20 px-3 py-2 text-sm disabled:opacity-40" onClick={()=>downloadLocalJson('activity-history.json',history)}>Export local history</button></div>
 <label className="mt-4 block text-sm">Import local history JSON<input type="file" accept=".json,application/json" disabled={busy} className="mt-2 block max-w-full" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value='';}}/></label>{error&&<p role="alert" className="mt-3 break-words text-xs text-amber-300">{error}</p>}
 <fieldset disabled={busy||mode==='synthetic'} className="mt-5 space-y-3 disabled:opacity-50"><legend className="text-sm">Append a labeled day (local only)</legend><label className="block text-sm">Day type <select className="rounded bg-[#101820] p-2" value={dayType} onChange={e=>setDayType(e.target.value==='weekend'?'weekend':'weekday')}><option>weekday</option><option>weekend</option></select></label><div className="grid gap-3 sm:grid-cols-2">{periods.map(p=><label key={p} className="text-sm">{p}<select className="mt-1 block w-full rounded bg-[#101820] p-2" value={slots[p]??''} onChange={e=>setSlots(old=>({...old,[p]:(e.target.value||null) as Activity|null}))}><option value="">Unknown</option>{activities.map(a=><option key={a}>{a}</option>)}</select></label>)}</div><button type="button" disabled={periods.every(p=>slots[p]===null)} className="rounded border border-cyan/50 px-3 py-2 text-sm disabled:opacity-40" onClick={add}>Append day</button></fieldset></section>
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Historical scenario model</h2><p className="mt-3 text-sm text-text-secondary">Ask what activities were typical in comparable historical contexts. These are smoothed frequencies, not calibrated forecasts or a live inference of the owner.</p>
 <div className="mt-4 grid gap-3 sm:grid-cols-3"><label className="text-sm">Day category<select className="mt-1 block w-full rounded bg-[#101820] p-2" value={queryType} onChange={e=>setQueryType(e.target.value==='weekend'?'weekend':'weekday')}><option>weekday</option><option>weekend</option></select></label><label className="text-sm">Period<select className="mt-1 block w-full rounded bg-[#101820] p-2" value={period} onChange={e=>setPeriod(e.target.value as Period)}>{periods.map(p=><option key={p}>{p}</option>)}</select></label><label className="text-sm">Previous period<select disabled={period==='morning'} className="mt-1 block w-full rounded bg-[#101820] p-2" value={previous??''} onChange={e=>setPrevious((e.target.value||null) as Activity|null)}><option value="">Unknown</option>{activities.map(a=><option key={a}>{a}</option>)}</select></label></div>
 <p className="mt-4 text-sm" role="status">{prediction.abstain?'Insufficient history: no estimate.':'Estimate from '+prediction.support+' labeled periods ('+prediction.method+').'}</p>
 {!prediction.abstain&&<div className="mt-4 space-y-3">{prediction.distribution.map(p=><div key={p.activity}><div className="flex justify-between text-sm"><span>{p.activity}</span><span>{(p.probability*100).toFixed(1)}%</span></div><div className="mt-1 h-2 rounded bg-white/10"><div className="h-2 rounded bg-teal-300/70" style={{width:(p.probability*100)+'%'}}/></div></div>)}</div>}
 <p className="mt-3 text-xs text-text-secondary">Minimum support is three matching periods. If previous-activity support is insufficient, the model backs off to matching day type and period. Unlabeled periods are excluded.</p></section>
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Historical holdout</h2>{evaluation?<p className="mt-3 text-sm">Last three days: {evaluation.scored}/{evaluation.eligible} labeled periods covered · Log loss {evaluation.logLoss?.toFixed(3)??'Unavailable'} · Unconditional baseline {evaluation.baselineLogLoss?.toFixed(3)??'Unavailable'} · Top-label accuracy {evaluation.accuracy===null?'Unavailable':(evaluation.accuracy*100).toFixed(1)+'%'}. Evaluated only where the context model did not abstain.</p>:<p className="mt-3 text-sm text-text-secondary">At least five ordered days needed.</p>}<p className="mt-3 text-xs text-text-secondary">Exploratory historical evaluation, not a qualified personal model or publication approval.</p></section></div>;
}
