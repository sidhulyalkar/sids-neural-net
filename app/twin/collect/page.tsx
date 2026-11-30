'use client';
import Link from 'next/link';
import {useState} from 'react';
import {downloadLocalJson} from '@/lib/twin/localExport';
const groups=[
 {title:'01 / Record movement',description:'Three separate 20–30 second recordings. Use the same stationary camera, lighting and distance; keep your whole body visible. Comfortable standing, slow squats or weight shifts are sufficient. Do not attempt difficult maneuvers for data collection.',tasks:[{id:'motion-1',label:'Record session-01.mp4 or .mov'},{id:'motion-2',label:'Record session-02.mp4 or .mov'},{id:'motion-3',label:'Record session-03.mp4 or .mov (held out)'},{id:'pose-review',label:'Process and inspect all three pose exports'}],href:'/twin/replay',action:'Inspect motion replay',second:'/twin/cohort',secondAction:'Compare sessions'},
 {title:'02 / Behavioral baseline',description:'Use Collection mode in the Neural Observatory. Each Start generates a fresh seed and conceals the reward schedule. Complete and export five sessions in collection order, preferably across occasions. Avoid selecting sessions based on performance.',tasks:Array.from({length:5},(_,i)=>({id:'behavior-'+(i+1),label:'Complete and export behavioral session '+(i+1)})),href:'/twin/brain',action:'Open reversal learning',second:'/twin/simulator',secondAction:'Fit and evaluate'},
 {title:'03 / Optional context',description:'These observations can improve future research but are not prerequisites for the first movement model. Unknown stays unknown.',tasks:[{id:'activity',label:'Label 14 days of coarse activity (unknown allowed)'},{id:'shasta',label:'Collect ordinary walk/play clips with Shasta; no risky recall tests'},{id:'photos',label:'Save optional private front, back and side body photos in comfortable clothing'},{id:'anatomy',label:'Obtain a trusted static reference GLB and review its license'}],href:'/twin/activity',action:'Label activity periods',second:'/twin/registry',secondAction:'Inspect shared evidence'}
] as const;
const keys=groups.flatMap(g=>g.tasks.map(t=>t.id));
const empty=()=>Object.fromEntries(keys.map(k=>[k,false])) as Record<string,boolean>;
function parseChecklist(input:unknown):Record<string,boolean>{
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid checklist');
 const v=input as Record<string,unknown>;
 if(Object.keys(v).length!==3||v.schemaVersion!==1||v.visibility!=='private-local'||!v.tasks||typeof v.tasks!=='object'||Array.isArray(v.tasks))throw Error('Invalid checklist format');
 const tasks=v.tasks as Record<string,unknown>;
 if(Object.keys(tasks).length!==keys.length||keys.some(k=>typeof tasks[k]!=='boolean'))throw Error('Invalid task checklist');
 return Object.fromEntries(keys.map(k=>[k,tasks[k]===true]));
}
export default function CollectPage(){
 const [tasks,setTasks]=useState(empty),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const completed=keys.filter(k=>tasks[k]).length;
 async function load(file:File){
  setBusy(true);setError('');
  try{if(file.size>16000)throw Error('Checklist exceeds 16 KB');setTasks(parseChecklist(JSON.parse(await file.text())));}
  catch(e){setError(e instanceof Error?e.message:'Import failed');}finally{setBusy(false);}
 }
 return <div className="mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-8">
 <Link href="/twin" className="text-sm text-[#a9cbbd]">Living Twin / evidence collection</Link>
 <p className="mt-6 font-mono text-xs uppercase tracking-widest text-[#a9cbbd]">First evidence milestone</p><h1 className="mt-3 text-4xl font-light tracking-tight sm:text-5xl">Collect, then explore.</h1>
 <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">Start with ordinary recordings and short experiments. No EEG, drone or anatomical measurements required. This checklist tracks your self-reported collection progress, not evidence quality or model validation.</p>
 <section className="mt-7 rounded-2xl border border-white/15 bg-[#101923] p-5"><div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl font-light">Collection progress</h2><p className="text-sm tabular-nums text-[#a9cbbd]" role="status">{completed}/{keys.length} tasks checked</p></div><progress className="mt-4 h-2 w-full accent-teal-300" value={completed} max={keys.length} aria-label="Collection checklist completion"/>
 <div className="mt-4 flex flex-wrap gap-3"><button type="button" disabled={busy} className="min-h-11 rounded border border-cyan/50 px-4 text-sm" onClick={()=>downloadLocalJson('collection_checklist.json',{schemaVersion:1,visibility:'private-local',tasks})}>Save checklist JSON</button><button type="button" disabled={busy} className="min-h-11 rounded border border-white/20 px-4 text-sm" onClick={()=>{setTasks(empty());setError('');}}>Reset checklist</button></div>
 <label className="mt-4 block text-sm">Resume from checklist JSON<input className="mt-2 block max-w-full text-xs" type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value='';}}/></label>{error&&<p role="alert" className="mt-2 text-sm text-amber-300">{error}</p>}<p className="mt-3 text-xs text-text-secondary">In memory only. Save before leaving; no uploads, live tracking or publication.</p></section>
 <div className="mt-6 space-y-5">{groups.map(g=><section key={g.title} className="rounded-2xl border border-white/15 p-5 sm:p-6"><h2 className="text-xl font-light">{g.title}</h2><p className="mt-3 text-sm leading-6 text-text-secondary">{g.description}</p><div className="mt-4 divide-y divide-white/10">{g.tasks.map(t=><label key={t.id} className="flex min-h-12 items-center gap-3 py-3 text-sm"><input type="checkbox" className="h-5 w-5 shrink-0 accent-teal-300" checked={tasks[t.id]} disabled={busy} onChange={e=>setTasks(old=>({...old,[t.id]:e.target.checked}))}/>{t.label}</label>)}</div><nav aria-label={g.title+' tools'} className="mt-4 flex flex-wrap gap-3"><Link href={g.href} className="rounded border border-cyan/50 px-4 py-3 text-sm text-cyan">{g.action}</Link><Link href={g.second} className="rounded border border-white/20 px-4 py-3 text-sm">{g.secondAction}</Link></nav></section>)}</div>
 <section className="mt-6 rounded-2xl border border-white/15 p-5"><h2 className="text-xl font-light">Process recordings locally</h2><p className="mt-3 text-sm leading-6 text-text-secondary">Keep source clips, pose exports and quality reports outside the website repository. The offline extractor requires Python, PyAV, MediaPipe and a local official Pose Landmarker model. Review visibility, identity and timing before using results. The first three recordings are for exploratory comparison, not a validated personal anatomical model.</p><div className="mt-4 flex flex-wrap gap-3"><a href="https://github.com/sidhulyalkar/sids-neural-net/blob/feature/living-neural-twin-foundation/docs/twin/VIDEO_V4.md" className="rounded border border-white/20 px-4 py-3 text-sm" target="_blank" rel="noreferrer">Video processing instructions</a><a href="https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/index" className="rounded border border-white/20 px-4 py-3 text-sm" target="_blank" rel="noreferrer">Official pose model</a><Link href="/twin" className="rounded border border-white/20 px-4 py-3 text-sm">Anatomy asset inspector</Link></div></section>
 </div>;
}
