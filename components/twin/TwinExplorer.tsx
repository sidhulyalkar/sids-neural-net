'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {Component,useState,type ReactNode} from 'react';
import {referencePose,segments,jointNames} from '@/lib/twin/body';
import {bodyEnvelope} from '@/lib/twin/envelope';
import {networkNodes,illustrativeEdges} from '@/lib/twin/neural';
const BodyScene=dynamic(()=>import('./BodyScene'),{ssr:false,loading:()=> <p className="p-5">Loading reference body...</p>});
const BrainScene=dynamic(()=>import('./BrainScene'),{ssr:false,loading:()=> <p className="p-5">Loading reference network...</p>});
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<p className="p-5">3D unavailable. Switch to the schematic.</p>:this.props.children;}
}
const views=[
 {id:'body',title:'Body',subtitle:'Articulation and movement',href:'/twin/body',action:'Explore body dynamics'},
 {id:'brain',title:'Brain',subtitle:'Neural systems and decision models',href:'/twin/brain',action:'Open neural observatory'},
] as const;
export default function TwinExplorer(){
 const [system,setSystem]=useState<'body'|'brain'>('body'),[mode,setMode]=useState<'2d'|'3d'>('2d');
 const [layer,setLayer]=useState<'rig'|'envelope'>('envelope'),[crouch,setCrouch]=useState(0),[region,setRegion]=useState(0);
 const pose=referencePose(crouch,0),selected=views.find(v=>v.id===system)!;
 const xy=(p:number[])=>[180+p[0]*125,268-p[1]*125];
 const brainXY=(p:readonly number[])=>[180+p[0]*83,140-p[1]*70];
 return <section aria-label="Unified reference explorer" className="mt-10 overflow-hidden rounded-3xl border border-white/15 bg-[#0b111a]">
 <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4 sm:p-5"><div className="flex gap-2">{views.map(v=><button key={v.id} type="button" aria-pressed={system===v.id} onClick={()=>setSystem(v.id)} className={'rounded-full border px-4 py-2 text-sm '+(system===v.id?'border-cyan text-cyan':'border-white/20 text-slate-300')}>{v.title}</button>)}</div><div className="flex gap-2">{(['2d','3d'] as const).map(v=><button key={v} type="button" aria-pressed={mode===v} onClick={()=>setMode(v)} className="rounded border border-white/20 px-3 py-2 text-xs text-slate-200">{v==='2d'?'Schematic':'3D orbit'}</button>)}</div></div>
 <div className="grid lg:grid-cols-[3fr_2fr]"><div className="relative h-[340px] sm:h-[420px]">
 <p className="pointer-events-none absolute left-4 top-4 z-10 text-xs uppercase tracking-widest text-slate-400">Procedural reference · not measured</p>
 {mode==='3d'?<Boundary key={system}>{system==='body'?<BodyScene pose={pose} showSegments showEnvelope={layer==='envelope'}/>:<BrainScene selected={region}/>}</Boundary>:system==='body'?
 <svg className="h-full w-full" viewBox="0 0 360 300" role="img" aria-label="Procedural body envelope and joint rig">
 <path d="M55 268 H305" stroke="#526779" strokeDasharray="4 6"/>
 {layer==='envelope'&&bodyEnvelope(pose).map(s=>{const a=xy(pose[s.from]),b=xy(pose[s.to]);return <line key={s.id} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#74afa6" strokeWidth={s.radius*250} opacity=".25" strokeLinecap="round"/>;})}
 {segments.map(([a,b])=><line key={a+b} x1={xy(pose[a])[0]} y1={xy(pose[a])[1]} x2={xy(pose[b])[0]} y2={xy(pose[b])[1]} stroke="#b9d6df" strokeWidth="2"/>)}
 {jointNames.map(j=><circle key={j} cx={xy(pose[j])[0]} cy={xy(pose[j])[1]} r={j==='head'?15:3.5} fill={j==='head'?'#203e48':'#9dd6c8'} stroke="#9dd6c8"/>)}
 </svg>:<svg className="h-full w-full" viewBox="0 0 360 300" role="img" aria-label="Illustrative neural network, not anatomical connectivity"><ellipse cx="180" cy="135" rx="150" ry="98" fill="#7896b2" fillOpacity=".06" stroke="#7896b2" strokeOpacity=".35"/>{illustrativeEdges.map(([a,b])=><line key={a+'-'+b} x1={brainXY(networkNodes[a].position)[0]} y1={brainXY(networkNodes[a].position)[1]} x2={brainXY(networkNodes[b].position)[0]} y2={brainXY(networkNodes[b].position)[1]} stroke="#719ba8" opacity=".6"/>)}{networkNodes.map((n,i)=><g key={n.id}><circle cx={brainXY(n.position)[0]} cy={brainXY(n.position)[1]} r={region===i?9:5} fill={region===i?'#efc58c':'#8bc8b9'}/><text x={brainXY(n.position)[0]} y={brainXY(n.position)[1]+20} fontSize="9" textAnchor="middle" fill="#c0d2dc">{n.name}</text></g>)}</svg>}
 </div><div className="flex flex-col justify-center gap-5 border-t border-white/10 p-5 text-slate-200 lg:border-l lg:border-t-0 sm:p-8"><div><p className="text-xs uppercase tracking-widest text-teal-300">{selected.subtitle}</p><h2 className="mt-3 text-3xl font-light">{system==='body'?'Embodied motion':'Neural architecture'}</h2></div>
 {system==='body'?<><label className="block text-sm">Representation<select value={layer} onChange={e=>setLayer(e.target.value==='rig'?'rig':'envelope')} className="mt-2 block w-full rounded border border-white/20 bg-[#101820] p-2"><option value="envelope">Segment envelope + joints</option><option value="rig">Joint rig only</option></select></label><label className="block text-sm">Crouch: {Math.round(crouch*100)}%<input className="mt-2 block w-full accent-teal-300" type="range" min={0} max={1} step=".05" value={crouch} onChange={e=>setCrouch(Number(e.target.value))}/></label><p className="text-xs leading-5 text-slate-400">Generic segment volumes, not skin, muscle, bone anatomy or fitted geometry. Motion replay accepts separately imported observations.</p></>:<><label className="block text-sm">Network region<select value={region} onChange={e=>setRegion(Number(e.target.value))} className="mt-2 block w-full rounded border border-white/20 bg-[#101820] p-2">{networkNodes.map((n,i)=><option key={n.id} value={i}>{n.name}</option>)}</select></label><p className="text-xs leading-5 text-slate-400">Region names are educational labels on a schematic; positions and edges are illustrative, not measured anatomy or functional connectivity.</p></>}
 <Link href={selected.href} className="rounded-lg border border-teal-300/50 px-4 py-3 text-center text-sm text-teal-200">{selected.action}</Link></div></div></section>;
}
