'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {Component,useMemo,useState,type ReactNode} from 'react';
import {referencePose,jointNames} from '@/lib/twin/body';
import {PoseSequenceSchema,displayBounds,displayPose,frameAt,kneeAngle,type PoseSequence} from '@/lib/twin/poseReplay';
import {bodyFocusOptions,type BodyFocus} from '@/lib/twin/visual';
import {networkNodes,illustrativeEdges} from '@/lib/twin/neural';
import {BodyDiagram,BrainDiagram} from './ReferenceDiagram';
import {useMotionOverlay,OverlayControls,PlaybackControls} from './MotionOverlayControls';
import {JointInspector} from './KinematicsDetail';
import {BodyResearch,BrainResearch} from './ResearchDetail';
import styles from './explorer.module.css';
const LocalAnatomyLab=dynamic(()=>import('./LocalAnatomyLab'),{ssr:false,loading:()=> <p className="p-6 text-sm">Loading anatomy inspector...</p>});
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
 const [system,setSystem]=useState<'body'|'brain'|'anatomy'>('body'),[mode,setMode]=useState<'2d'|'3d'>('2d');
 const [layer,setLayer]=useState<'rig'|'envelope'>('envelope'),[focus,setFocus]=useState<BodyFocus>('all'),[crouch,setCrouch]=useState(0),[lean,setLean]=useState(0),[azimuth,setAzimuth]=useState(24),[region,setRegion]=useState(2),[links,setLinks]=useState(true),[resetKey,setResetKey]=useState(0);
 const [playbackEpoch,setPlaybackEpoch]=useState(0);
 const [recording,setRecording]=useState<PoseSequence|null>(null),[cursor,setCursor]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const bounds=useMemo(()=>recording?displayBounds(recording):null,[recording]);
 const motion=useMotionOverlay(recording,cursor,bounds);
 const raw=recording?frameAt(recording,cursor)?.joints??{}:referencePose(crouch,lean);
 const pose=recording&&bounds?displayPose(raw,bounds):referencePose(crouch,lean),knee=kneeAngle(raw,'left');
 async function load(file:File){setBusy(true);setError('');try{if(file.size>8000000)throw Error('Maximum file size is 8 MB');const next=PoseSequenceSchema.parse(JSON.parse(await file.text()));setRecording(next);setCursor(0);setPlaybackEpoch(n=>n+1);setSystem('body');}catch(e){setError(e instanceof Error?e.message:'Invalid pose file');}finally{setBusy(false);}}
 const node=networkNodes[region],degree=illustrativeEdges.filter(([a,b])=>a===region||b===region).length;
 function reset(){setCursor(0);setPlaybackEpoch(n=>n+1);setLayer('envelope');setFocus('all');setCrouch(0);setLean(0);setAzimuth(24);setRegion(2);setLinks(true);setResetKey(n=>n+1);}
 return <section aria-label="Unified reference explorer" className={styles.shell}>
 <div className={styles.toolbar}><div className={styles.switcher} role="group" aria-label="Biological system">{(['body','brain','anatomy'] as const).map(v=><button key={v} type="button" aria-pressed={system===v} disabled={busy} onClick={()=>setSystem(v)}>{v==='body'?'Body':v==='brain'?'Brain':'Anatomy assets'}</button>)}</div>
 {system!=='anatomy'&&<div className="flex flex-wrap items-center gap-2"><div className={styles.switcher} role="group" aria-label="Display mode">{(['2d','3d'] as const).map(v=><button key={v} type="button" aria-pressed={mode===v} onClick={()=>setMode(v)}>{v==='2d'?'Schematic':'3D orbit'}</button>)}</div><button type="button" className={styles.reset} disabled={busy} onClick={reset}>Reset view</button></div>}</div>
 {system==='anatomy'?<Boundary><LocalAnatomyLab/></Boundary>:<div className={styles.layout}><div className={styles.stage} data-twin-stage>
 <div className={styles.annotation}><span>{system==='body'?'01 / Embodied motion':'02 / Neural systems'}</span><span>{system==='body'&&recording?'Local pose · unverified':'Reference model'}</span></div>
 <div key={system+mode} className={styles.canvas}>{mode==='3d'?<Boundary key={system+resetKey}>{system==='body'?<BodyScene pose={pose} showSegments showEnvelope={!recording&&layer==='envelope'} local={!!recording} focus={focus} onFocus={setFocus} motion={motion.overlay}/>:<BrainScene selected={region} showLinks={links} onSelect={setRegion}/>}</Boundary>:system==='body'?<BodyDiagram pose={pose} focus={focus} azimuth={azimuth} envelope={!recording&&layer==='envelope'} local={!!recording} onFocus={setFocus} motion={motion.overlay}/>:<BrainDiagram selected={region} links={links} onSelect={setRegion}/>}</div>
 <div className={styles.legend}><span>{system==='body'?recording?'Reconstructed joints · local':'Joint rig · select a region':'Nodes · select a region'}</span><span>{mode==='3d'?'Drag to orbit · pinch to zoom':system==='body'?'Orthographic schematic':'Network diagram'}</span></div></div>
 <div className={styles.inspector} data-twin-inspector>
 <div><p className={styles.eyebrow}>{system==='body'?'Movement and geometry':'Systems and cognition'}</p><h2 className="mt-2 text-[clamp(1.5rem,2.5vw,2rem)] font-light leading-tight tracking-tight">{system==='body'?'The moving body':node.name}</h2><p className="mt-3 text-sm leading-6 text-slate-300">{system==='body'?'Inspect joint articulation and the geometry that supports motion.':regionNotes[node.id]}</p></div>
 {system==='body'?<>
 <details className="text-sm"><summary className="cursor-pointer text-[#bad9cc]">Use local recorded motion</summary><label className="mt-3 block text-xs">Import explorer pose JSON<input className="mt-2 block max-w-full text-xs" type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value='';}}/></label><p className="mt-2 text-xs text-slate-400">No upload or persistence. Imported labels are unverified.</p>{recording&&<button type="button" disabled={busy} className="mt-2 underline" onClick={()=>{setRecording(null);setCursor(0);setError('');}}>Return to reference</button>}{error&&<p role="alert" className="mt-2 max-h-24 overflow-auto break-words text-xs text-amber-300">{error}</p>}</details>
 {recording?<label className={styles.control}>Recorded pose time · {cursor} ms<input type="range" min={0} max={Math.max(1,recording.frames.at(-1)!.offsetMs)} disabled={recording.frames.at(-1)!.offsetMs===0} step={1} value={cursor} onChange={e=>setCursor(Number(e.target.value))}/><span className="text-xs text-slate-400">{recording.evidence} · {recording.coordinateFrame} · {frameAt(recording,cursor)?'Source frame available':'No frame within 250 ms'}</span></label>:<label className={styles.control}>Representation<select value={layer} onChange={e=>setLayer(e.target.value==='rig'?'rig':'envelope')}><option value="envelope">Segment envelope + joints</option><option value="rig">Joint rig only</option></select></label>}
 {recording&&<><PlaybackControls key={playbackEpoch} cursor={cursor} end={recording.frames.at(-1)!.offsetMs} onSeek={setCursor} disabled={busy}/><OverlayControls state={motion}/></>}
 <label className={styles.control}>Focus region<select value={focus} onChange={e=>setFocus(e.target.value as BodyFocus)}>{bodyFocusOptions.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select></label>
 {!recording&&<div className={styles.controlPair}><label className={styles.control}>Crouch · {Math.round(crouch*100)}%<input type="range" min={0} max={1} step=".05" value={crouch} onChange={e=>setCrouch(Number(e.target.value))}/></label>
 <label className={styles.control}>Trunk lean · {lean.toFixed(2)}<input type="range" min={-1} max={1} step=".05" value={lean} onChange={e=>setLean(Number(e.target.value))}/></label>
 </div>}{mode==='2d'&&<label className={styles.control}>View angle · {azimuth}°<input type="range" min={-90} max={90} step={3} value={azimuth} onChange={e=>setAzimuth(Number(e.target.value))}/></label>}
 <dl className={styles.metric}><div><dt>Left knee angle</dt><dd>{knee===null?'N/A':knee.toFixed(1)+'°'}</dd></div><div><dt>Joint points</dt><dd>{jointNames.filter(j=>pose[j]!=null).length}/15</dd></div></dl>
 <p className="text-xs leading-5 text-slate-400">{recording?'Imported model-space joints; display is rescaled and missing observations remain missing. Not a verified personal model.':'Generic segment volumes, not skin, muscle, bone anatomy or fitted geometry. Values are illustrative.'}</p>
 <details className="text-sm"><summary className="cursor-pointer text-[#bad9cc]">Detailed joint measurements</summary><div className="mt-3"><JointInspector pose={raw} focus={focus} local={!!recording}/></div></details>
 <BodyResearch focus={focus}/>
 <Link href="/twin/body" className={styles.action}>Explore body dynamics <span aria-hidden="true">↗</span></Link>
 </>:<>
 <label className={styles.control}>Network region<select value={region} onChange={e=>setRegion(Number(e.target.value))}>{networkNodes.map((n,i)=><option key={n.id} value={i}>{n.name}</option>)}</select></label>
 <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-teal-300" checked={links} onChange={e=>setLinks(e.target.checked)}/> Show schematic links</label>
 <dl className={styles.metric}><div><dt>Reference nodes</dt><dd>{networkNodes.length}</dd></div><div><dt>Selected node links</dt><dd>{degree}</dd></div></dl>
 <p className="text-xs leading-5 text-slate-400">Educational region labels only. Positions and edges do not represent measured anatomy, functional connectivity or personal neural activity.</p>
 <BrainResearch selected={region} onSelect={setRegion}/>
 <Link href="/twin/brain" className={styles.action}>Open neural observatory <span aria-hidden="true">↗</span></Link></>}
 </div></div>}</section>;
}
