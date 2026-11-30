'use client';
import {useMemo,useState} from 'react';
import {angleDefinitions,readAngle,trunkInclination,angleTimeline,angleRuns,angleSummary,type AngleId,type JointSample} from '@/lib/twin/kinematics';
import type {BodyFocus} from '@/lib/twin/visual';
import type {PoseSequence} from '@/lib/twin/poseReplay';
const fmt=(v:number|null)=>v===null?'Unavailable':v.toFixed(1)+'°';
export function JointInspector({pose,focus,local=false}:{pose:JointSample;focus:BodyFocus;local?:boolean}){
 const rows=angleDefinitions.filter(d=>focus==='all'||focus===d.region);
 return <section className="rounded-lg border border-white/10 p-3"><h3 className="text-sm font-medium text-[#d7e7e0]">Joint geometry</h3><p className="mt-1 text-xs leading-5 text-slate-400">{local?'Source coordinate estimates; unavailable joints remain missing.':'Illustrative articulated reference.'} Angles are internal three-point angles, not clinical range of motion.</p>
 <dl className="mt-3 grid gap-2">{rows.map(d=>{const v=readAngle(pose,d.id);return <div key={d.id} className="border-b border-white/10 pb-2"><div className="flex justify-between gap-3 text-xs"><dt>{d.label}</dt><dd className="shrink-0 tabular-nums text-[#c7e5d9]">{fmt(v)}</dd></div>{v!==null&&<div className="mt-2 h-1 rounded bg-white/10" aria-hidden="true"><div className="h-1 rounded bg-[#91c4b2]" style={{width:v/180*100+'%'}}/></div>}</div>;})}
 {(focus==='all'||focus==='trunk')&&<div className="flex justify-between gap-3 text-xs"><dt>Trunk relative to +Y</dt><dd className="tabular-nums">{fmt(trunkInclination(pose))}</dd></div>}</dl>
 <p className="mt-2 text-xs leading-5 text-slate-400">Hip and shoulder values use trunk proxies. +Y is a model coordinate axis, not necessarily gravity. No muscle force, loading or clinical interpretation.</p></section>;
}
export function MotionTimeline({sequence,cursor,onSeek}:{sequence:PoseSequence;cursor:number;onSeek:(ms:number)=>void}){
 const [angle,setAngle]=useState<AngleId>('left-knee');
 const points=useMemo(()=>angleTimeline(sequence.frames,angle),[sequence,angle]),runs=useMemo(()=>angleRuns(points),[points]),summary=useMemo(()=>angleSummary(points),[points]);
 const end=sequence.frames.at(-1)!.offsetMs,x=(ms:number)=>40+ms/Math.max(1,end)*610,y=(v:number)=>180-v/180*150;
 return <section className="rounded-xl border border-white/15 bg-[#101923] p-5"><h2 className="text-xl font-light">Multijoint motion timeline</h2><p className="mt-2 text-sm text-text-secondary">Explore observed joint geometry over time. Paths break at missing samples and gaps longer than 250 ms. Lines between adjacent observations are visual guides only.</p>
 <label className="mt-4 block text-sm">Joint angle<select className="mt-2 block max-w-full rounded bg-[#0b141d] p-2" value={angle} onChange={e=>setAngle(e.target.value as AngleId)}>{angleDefinitions.map(d=><option key={d.id} value={d.id}>{d.label}</option>)}</select></label>
 <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{[{label:'Available samples',value:summary.available+'/'+summary.total},{label:'Median',value:fmt(summary.median)},{label:'Minimum',value:fmt(summary.min)},{label:'Maximum',value:fmt(summary.max)}].map(m=><div key={m.label} className="rounded-lg bg-[#0b141d] p-3"><p className="text-xs text-slate-400">{m.label}</p><p className="mt-1 text-lg tabular-nums">{m.value}</p></div>)}</div>
 <svg viewBox="0 0 670 220" className="mt-4 w-full" role="img" aria-label="Joint angle timeline with missing-data gaps and selected pose time">
 {[0,45,90,135,180].map(v=><g key={v}><path d={'M40 '+y(v)+' H650'} stroke="#9cb0bd" strokeOpacity=".16"/><text x="34" y={y(v)+3} textAnchor="end" fontSize="10" fill="#b6c8ce">{v}°</text></g>)}
 {runs.map((run,i)=>run.length===1?<circle key={i} cx={x(run[0].offsetMs)} cy={y(run[0].value!)} r="2.5" fill="#91c4b2"/>:<polyline key={i} points={run.map(p=>x(p.offsetMs)+','+y(p.value!)).join(' ')} fill="none" stroke="#91c4b2" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>)}
 <path d={'M'+x(cursor)+' 23 V185'} stroke="#e7bc86" strokeDasharray="4 3"/><text x="40" y="205" fill="#b6c8ce" fontSize="10">0 ms</text><text x="650" y="205" textAnchor="end" fill="#b6c8ce" fontSize="10">{end} ms</text></svg>
 <label className="block text-sm">Timeline cursor · {cursor} ms<input type="range" min={0} max={Math.max(1,end)} step={1} disabled={end===0} value={cursor} className="mt-2 block w-full accent-teal-300" onChange={e=>onSeek(Number(e.target.value))}/></label>
 <p className="mt-3 text-xs text-text-secondary">Sample median and extrema are descriptive and may be affected by estimator errors. Source coordinates are not calibrated anatomy.</p></section>;
}
