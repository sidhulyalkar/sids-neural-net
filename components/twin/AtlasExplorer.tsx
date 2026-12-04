'use client';
import { useState } from 'react';
import { demoEvents,eventKey,featureNames,neighbors,sessionTrajectory,sources,type Source } from '@/lib/twin/events';
const panel='rounded-2xl border border-white/15 bg-white/[.025] p-5';
export default function AtlasExplorer(){
 const [source,setSource]=useState<Source>('motionos');
 const [selectedId,setSelectedId]=useState('motionos-1');
 const [cursor,setCursor]=useState(0);
 const events=demoEvents.filter(e=>e.source===source);
 const selected=events.find(e=>e.id===selectedId)??events[0];
 const trajectory=sessionTrajectory(selected,events), near=neighbors(selected,events);
 const [xLabel,yLabel]=featureNames[source];
 const xy=(f:readonly number[])=>[35+f[0]*290,190-f[1]*160];
 const duration=selected.endMs-selected.startMs;
 const value=selected.samples.reduce((prev,s)=>s.offsetMs<=cursor?s:prev,selected.samples[0]);
 function select(id:string){setSelectedId(id);setCursor(0);}
 return <div className="mt-8 space-y-5">
 <div className="flex flex-wrap gap-2">{sources.map(s=><button key={s} type="button" aria-pressed={s===source} onClick={()=>{setSource(s);select(s+'-1');}} className={'rounded-lg border px-4 py-2 text-sm '+(s===source?'border-cyan text-cyan':'border-white/20')}>{s}</button>)}</div>
 <div className="grid gap-5 lg:grid-cols-2">
 <section className={panel}><p className="font-mono text-xs text-cyan">01 / Compatible feature space</p><h2 className="mt-2 text-xl">Event geometry</h2>
 <svg viewBox="0 0 360 225" role="img" aria-label={'Synthetic feature plot: '+xLabel+' and '+yLabel} className="mt-3 w-full">
 {[0,.25,.5,.75,1].map(v=><g key={v}><path d={'M35 '+(190-v*160)+' H325 M'+(35+v*290)+' 30 V190'} stroke="currentColor" opacity=".12"/><text x={35+v*290} y="207" textAnchor="middle" fill="currentColor" fontSize="9">{v}</text></g>)}
 <polyline points={trajectory.map(e=>xy(e.features).join(',')).join(' ')} fill="none" stroke="#708eae" strokeDasharray="4 4"/>
 {events.map(e=>{const [x,y]=xy(e.features);return <g key={eventKey(e)}><circle cx={x} cy={y} r={e.id===selected.id?8:5} fill={e.id===selected.id?'#f0c88f':'#82cbb8'}/><text x={x+8} y={y-8} fontSize="9" fill="currentColor">{e.id.split('-').at(-1)}</text></g>;})}
 </svg>
 <p className="text-xs text-text-secondary">X: {xLabel} · Y: {yLabel}. Normalized synthetic features; not a learned embedding. Dashed edges indicate event order, not neural connectivity.</p>
 <label className="mt-4 block text-sm">Select event <select className="ml-2 rounded border border-white/20 bg-[#101820] p-2" value={selected.id} onChange={e=>select(e.target.value)}>{events.map(e=><option key={e.id} value={e.id}>{e.id}</option>)}</select></label>
 </section>
 <section className={panel}><p className="font-mono text-xs text-cyan">02 / Evidence-linked replay</p><h2 className="mt-2 text-xl">{selected.kind}</h2>
 <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><dt>Evidence</dt><dd>{selected.evidence.kind}</dd><dt>Artifact</dt><dd>{selected.evidence.artifactId}</dd><dt>Session</dt><dd>{selected.sessionId}</dd><dt>Duration</dt><dd>{duration} ms</dd></dl>
 <svg viewBox="0 0 340 125" role="img" aria-label="Synthetic event samples and replay cursor" className="mt-4 w-full"><polyline points={selected.samples.map(s=>(10+s.offsetMs/duration*320)+','+(110-s.value*95)).join(' ')} fill="none" stroke="#82cbb8" strokeWidth="2"/><line x1={10+cursor/duration*320} x2={10+cursor/duration*320} y1="8" y2="118" stroke="#f0c88f"/>{selected.samples.map(s=><circle key={s.offsetMs} cx={10+s.offsetMs/duration*320} cy={110-s.value*95} r="3" fill="#82cbb8"/>)}</svg>
 <label className="block text-sm">Replay cursor: {cursor} ms<input className="block w-full accent-teal-300" type="range" min={0} max={duration} step={1} value={cursor} onChange={e=>setCursor(Number(e.target.value))}/></label>
 <p className="mt-2 text-xs text-text-secondary">Last available sample: {value.value.toFixed(2)} at {value.offsetMs} ms. No source video is attached.</p>
 </section>
 </div>
 <section className={panel}><p className="font-mono text-xs text-cyan">03 / Event neighborhood</p><h2 className="mt-2 text-xl">Nearest compatible observations</h2><div className="mt-4 flex flex-wrap gap-3">{near.map(n=><button key={n.event.id} type="button" onClick={()=>select(n.event.id)} className="rounded-lg border border-white/20 p-3 text-left text-sm">{n.event.id}<span className="block text-xs text-text-secondary">Distance {n.distance.toFixed(3)}</span></button>)}</div><p className="mt-4 text-xs text-text-secondary">Comparisons are restricted to a matching feature space and evidence class. Cross-project alignment and anatomical connectivity are unavailable.</p></section>
 </div>;
}
