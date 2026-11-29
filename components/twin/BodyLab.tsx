'use client';
import dynamic from 'next/dynamic';
import {Component,useState,type ReactNode} from 'react';
import {jointNames,segments,referencePose,jointAngle} from '@/lib/twin/body';
const BodyScene=dynamic(()=>import('./BodyScene'),{ssr:false,loading:()=> <p>Loading 3D reference...</p>});
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<p>3D unavailable. Select schematic.</p>:this.props.children;}
}
export default function BodyLab(){
 const [crouch,setCrouch]=useState(0),[lean,setLean]=useState(0),[view,setView]=useState<'2d'|'3d'>('2d'),[segmentsOn,setSegmentsOn]=useState(true);
 const pose=referencePose(crouch,lean),xy=(j:typeof jointNames[number])=>[180+pose[j][0]*120,260-pose[j][1]*120];
 return <div className="mt-8 grid gap-5 lg:grid-cols-[2fr_1fr]"><section className="rounded-2xl border border-white/15 bg-[#0b111a] p-4"><div className="flex gap-2">{(['2d','3d'] as const).map(v=><button type="button" key={v} aria-pressed={v===view} className="rounded border border-white/20 px-4 py-2 text-sm" onClick={()=>setView(v)}>{v==='2d'?'Schematic':'3D orbit'}</button>)}</div>
 <div className="mt-3 h-96">{view==='3d'?<Boundary><BodyScene pose={pose} showSegments={segmentsOn}/></Boundary>:<svg className="h-full w-full" viewBox="0 0 360 280" role="img" aria-label="Synthetic articulated reference body"><path d="M30 260 H330" stroke="#506678"/>{segmentsOn&&segments.map(([a,b])=><line key={a+b} x1={xy(a)[0]} y1={xy(a)[1]} x2={xy(b)[0]} y2={xy(b)[1]} stroke="#b9d6df" strokeWidth="3"/>)}{jointNames.map(j=><circle key={j} cx={xy(j)[0]} cy={xy(j)[1]} r={j==='head'?12:4} fill={j==='pelvis'?'#e8bd7c':'#75b4ad'}/>)}</svg>}</div>
 </section><section className="rounded-2xl border border-white/15 p-5 space-y-5"><h2 className="text-xl">Reference pose</h2><label className="block text-sm">Crouch {crouch.toFixed(2)}<input className="block w-full accent-teal-300" type="range" min="0" max="1" step=".05" value={crouch} onChange={e=>setCrouch(Number(e.target.value))}/></label><label className="block text-sm">Trunk lean {lean.toFixed(2)}<input className="block w-full accent-teal-300" type="range" min="-1" max="1" step=".05" value={lean} onChange={e=>setLean(Number(e.target.value))}/></label><label className="flex gap-2 text-sm"><input type="checkbox" checked={segmentsOn} onChange={e=>setSegmentsOn(e.target.checked)}/> Show segment links</label><p className="text-sm">Model knee angle: {jointAngle(pose.leftHip,pose.leftKnee,pose.leftAnkle).toFixed(1)}°</p><p className="text-xs leading-5 text-text-secondary">Analytic reference geometry, arbitrary units. Not a fitted skeleton, anatomical mesh, force estimate or measurement of the owner.</p></section></div>;
}
