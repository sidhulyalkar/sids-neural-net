'use client';
import {useMemo,useState} from 'react';
import {posePoints,type SessionSequence,type PosePoint} from '@/lib/twin/crossSession';
const labels=['Left knee','Right knee','Left elbow','Right elbow'];
const colors=['#91c4b2','#9bb1df','#c2a3d4','#dfab83','#9bc7d5'];
export default function CohortPlot({sequences,query,onQuery}:{sequences:readonly SessionSequence[];query:PosePoint;onQuery:(index:number)=>void}){
 const [xAxis,setX]=useState(0),[yAxis,setY]=useState(2);
 const groups=useMemo(()=>sequences.map(s=>posePoints(s)),[sequences]);
 const held=groups.at(-1)??[];
 const x=(p:PosePoint)=>42+p.vector[xAxis]*290,y=(p:PosePoint)=>222-p.vector[yAxis]*190;
 return <div className="mt-5 rounded-xl border border-white/10 bg-[#0b141d] p-4">
 <h3 className="text-base font-medium text-[#e6ece9]">Pose feature space</h3><p className="mt-2 text-xs leading-5 text-text-secondary">Two selected angles from the four-dimensional retrieval vector. This is a direct projection, not a learned embedding. Overlapping poses may coincide.</p>
 <div className="mt-3 grid grid-cols-2 gap-3">{[{label:'Horizontal axis',axis:xAxis,set:setX},{label:'Vertical axis',axis:yAxis,set:setY}].map(a=><label key={a.label} className="min-w-0 text-xs">{a.label}<select className="mt-1 block w-full rounded bg-[#18252e] p-2" value={a.axis} onChange={e=>a.set(Number(e.target.value))}>{labels.map((l,i)=><option key={l} value={i}>{l}</option>)}</select></label>)}</div>
 <svg viewBox="0 0 360 260" className="mt-3 w-full" role="img" aria-label="Sampled joint angle feature space; amber marks held-out query">
 {[0,45,90,135,180].map(v=><g key={v}><path d={'M42 '+(222-v/180*190)+' H332 M'+(42+v/180*290)+' 32 V222'} stroke="#9cb0bd" strokeOpacity=".15" fill="none"/><text x="37" y={226-v/180*190} fontSize="9" textAnchor="end" fill="#b6c8ce">{v}°</text><text x={42+v/180*290} y="236" fontSize="9" textAnchor="middle" fill="#b6c8ce">{v}°</text></g>)}
 {groups.map((g,i)=><g key={sequences[i].artifactId}>{g.map(p=><circle key={p.offsetMs} cx={x(p)} cy={y(p)} r={i===groups.length-1?3:2} fill={i===groups.length-1?'#e7bc86':colors[i%colors.length]} opacity={i===groups.length-1?.65:.45}/>)}</g>)}
 <circle cx={x(query)} cy={y(query)} r="7" fill="none" stroke="#f5d6a5" strokeWidth="2"/>
 <text x="187" y="254" textAnchor="middle" fontSize="10" fill="#b6c8ce">{labels[xAxis]}</text><text x="42" y="17" fontSize="10" fill="#b6c8ce">{labels[yAxis]}</text></svg>
 <div className="flex flex-wrap gap-4 text-xs"><span className="text-[#91c4b2]">Earlier recordings</span><span className="text-[#e7bc86]">Held-out recording</span><span>Ring: selected query</span></div>
 <label className="mt-4 block text-xs">Held-out sampled frame index<input type="range" className="mt-2 block w-full accent-teal-300" min={0} max={Math.max(0,held.length-1)} value={Math.max(0,held.findIndex(p=>p.offsetMs===query.offsetMs))} disabled={held.length<2} onChange={e=>onQuery(Number(e.target.value))}/></label>
 <h4 className="mt-4 text-sm">Held-out angle timeline</h4><svg viewBox="0 0 360 126" className="mt-2 w-full" role="img" aria-label="Selected joint angles at actual sampled times, without interpolation">
 {held.map(p=>{const t=42+p.offsetMs/Math.max(1,sequences.at(-1)!.frames.at(-1)!.offsetMs)*290;return <g key={p.offsetMs}><circle cx={t} cy={100-p.vector[xAxis]*80} r="2" fill="#91c4b2"/><circle cx={t} cy={100-p.vector[yAxis]*80} r="2" fill="#e7bc86"/></g>;})}
 <path d={'M'+(42+query.offsetMs/Math.max(1,sequences.at(-1)!.frames.at(-1)!.offsetMs)*290)+' 12 V104'} stroke="#f5d6a5" strokeDasharray="3 3"/><text x="42" y="121" fontSize="9" fill="#b6c8ce">0 ms</text><text x="332" y="121" textAnchor="end" fontSize="9" fill="#b6c8ce">{sequences.at(-1)!.frames.at(-1)!.offsetMs} ms</text></svg>
 <p className="text-xs text-text-secondary"><span className="text-[#91c4b2]">{labels[xAxis]}</span> · <span className="text-[#e7bc86]">{labels[yAxis]}</span>. Sampled points only; no inferred movement through missing frames.</p></div>;
}
