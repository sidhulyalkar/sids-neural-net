'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {Component,useState,type ReactNode} from 'react';
import {referencePose,jointAngle} from '@/lib/twin/body';
import {bodyFocusOptions,type BodyFocus} from '@/lib/twin/visual';
import {networkNodes,illustrativeEdges} from '@/lib/twin/neural';
import {BodyDiagram,BrainDiagram} from './ReferenceDiagram';
import styles from './explorer.module.css';
const BodyScene=dynamic(()=>import('./BodyScene'),{ssr:false,loading:()=> <p className="p-5 text-sm">Loading reference body...</p>});
const BrainScene=dynamic(()=>import('./BrainScene'),{ssr:false,loading:()=> <p className="p-5 text-sm">Loading reference network...</p>});
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<p className="p-5 text-sm">3D unavailable. Switch to the schematic.</p>:this.props.children;}
}
const regionNotes:Record<string,string>={
 frontal:'Includes systems involved in planning and action selection.',
 premotor:'Associated with preparation and organization of movement.',
 sensorimotor:'Represents systems involved in movement and bodily sensation.',
 parietal:'Includes systems involved in spatial representation and sensory integration.',
 occipital:'Includes cortical systems supporting visual processing.',
 temporal:'Includes systems involved in auditory processing, recognition and memory.',
 association:'A broad educational label for integrative processing across distributed systems.',
};
export default function TwinExplorer(){
 const [system,setSystem]=useState<'body'|'brain'>('body'),[mode,setMode]=useState<'2d'|'3d'>('2d');
 const [layer,setLayer]=useState<'rig'|'envelope'>('envelope'),[focus,setFocus]=useState<BodyFocus>('all'),[crouch,setCrouch]=useState(0),[lean,setLean]=useState(0),[azimuth,setAzimuth]=useState(24),[region,setRegion]=useState(2),[links,setLinks]=useState(true),[resetKey,setResetKey]=useState(0);
 const pose=referencePose(crouch,lean),knee=jointAngle(pose.leftHip,pose.leftKnee,pose.leftAnkle);
 const node=networkNodes[region],degree=illustrativeEdges.filter(([a,b])=>a===region||b===region).length;
 function reset(){setLayer('envelope');setFocus('all');setCrouch(0);setLean(0);setAzimuth(24);setRegion(2);setLinks(true);setResetKey(n=>n+1);}
 return <section aria-label="Unified reference explorer" className={styles.shell}>
 <div className={styles.toolbar}><div className={styles.switcher} role="group" aria-label="Biological system">{(['body','brain'] as const).map(v=><button key={v} type="button" aria-pressed={system===v} onClick={()=>setSystem(v)}>{v==='body'?'Body':'Brain'}</button>)}</div>
 <div className="flex flex-wrap items-center gap-2"><div className={styles.switcher} role="group" aria-label="Display mode">{(['2d','3d'] as const).map(v=><button key={v} type="button" aria-pressed={mode===v} onClick={()=>setMode(v)}>{v==='2d'?'Schematic':'3D orbit'}</button>)}</div><button type="button" className={styles.reset} onClick={reset}>Reset view</button></div></div>
 <div className={styles.layout}><div className={styles.stage}>
 <div className={styles.annotation}><span>{system==='body'?'01 / Embodied motion':'02 / Neural systems'}</span><span>Reference model</span></div>
 <div className={styles.canvas}>{mode==='3d'?<Boundary key={system+resetKey}>{system==='body'?<BodyScene pose={pose} showSegments showEnvelope={layer==='envelope'} focus={focus}/>:<BrainScene selected={region} showLinks={links}/>}</Boundary>:system==='body'?<BodyDiagram pose={pose} focus={focus} azimuth={azimuth} envelope={layer==='envelope'}/>:<BrainDiagram selected={region} links={links}/>}</div>
 <div className={styles.legend}><span>{system==='body'?'Joint rig · procedural volumes':'Nodes · illustrative edges'}</span><span>{mode==='3d'?'Drag to orbit · pinch to zoom':system==='body'?'Orthographic schematic':'Network diagram'}</span></div></div>
 <div className={styles.inspector}>
 <div><p className={styles.eyebrow}>{system==='body'?'Movement and geometry':'Systems and cognition'}</p><h2 className="mt-2 text-3xl font-light tracking-tight">{system==='body'?'The moving body':node.name}</h2><p className="mt-3 text-sm leading-6 text-slate-300">{system==='body'?'Inspect joint articulation and the geometry that supports motion.':regionNotes[node.id]}</p></div>
 {system==='body'?<>
 <label className={styles.control}>Representation<select value={layer} onChange={e=>setLayer(e.target.value==='rig'?'rig':'envelope')}><option value="envelope">Segment envelope + joints</option><option value="rig">Joint rig only</option></select></label>
 <label className={styles.control}>Focus region<select value={focus} onChange={e=>setFocus(e.target.value as BodyFocus)}>{bodyFocusOptions.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
 <label className={styles.control}>Crouch · {Math.round(crouch*100)}%<input type="range" min={0} max={1} step=".05" value={crouch} onChange={e=>setCrouch(Number(e.target.value))}/></label>
 <label className={styles.control}>Trunk lean · {lean.toFixed(2)}<input type="range" min={-1} max={1} step=".05" value={lean} onChange={e=>setLean(Number(e.target.value))}/></label>
 {mode==='2d'&&<label className={styles.control}>View angle · {azimuth}°<input type="range" min={-90} max={90} step={3} value={azimuth} onChange={e=>setAzimuth(Number(e.target.value))}/></label>}
 <dl className={styles.metric}><div><dt>Model knee angle</dt><dd>{knee.toFixed(1)}°</dd></div><div><dt>Joint points</dt><dd>15</dd></div></dl>
 <p className="text-xs leading-5 text-slate-400">Generic segment volumes, not skin, muscle, bone anatomy or fitted geometry. Values are illustrative.</p>
 <Link href="/twin/body" className={styles.action}>Explore body dynamics <span aria-hidden="true">↗</span></Link>
 </>:<>
 <label className={styles.control}>Network region<select value={region} onChange={e=>setRegion(Number(e.target.value))}>{networkNodes.map((n,i)=><option key={n.id} value={i}>{n.name}</option>)}</select></label>
 <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-teal-300" checked={links} onChange={e=>setLinks(e.target.checked)}/> Show schematic links</label>
 <dl className={styles.metric}><div><dt>Reference nodes</dt><dd>{networkNodes.length}</dd></div><div><dt>Selected node links</dt><dd>{degree}</dd></div></dl>
 <p className="text-xs leading-5 text-slate-400">Educational region labels only. Positions and edges do not represent measured anatomy, functional connectivity or personal neural activity.</p>
 <Link href="/twin/brain" className={styles.action}>Open neural observatory <span aria-hidden="true">↗</span></Link></>}
 </div></div></section>;
}
