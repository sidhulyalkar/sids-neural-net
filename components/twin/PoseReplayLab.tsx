'use client';
import dynamic from 'next/dynamic';
import {Component,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {BodyDiagram} from './ReferenceDiagram';
import {useMotionOverlay,OverlayControls,PlaybackControls} from './MotionOverlayControls';
import {PoseSequenceSchema,displayBounds,displayPose,frameAt,kneeAngle,referenceSequence,videoSeekSeconds,poseCoverage} from '@/lib/twin/poseReplay';
import {MotionTimeline,JointInspector} from './KinematicsDetail';
import SegmentConsistency from './SegmentConsistency';
import MovementWindows from './MovementWindows';
import {downloadLocalJson} from '@/lib/twin/localExport';
const BodyScene=dynamic(()=>import('./BodyScene'),{ssr:false,loading:()=> <p>Loading 3D viewer...</p>});
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<p>3D unavailable. Select schematic.</p>:this.props.children;}
}
export default function PoseReplayLab(){
 const [sequence,setSequence]=useState(referenceSequence),[cursor,setCursor]=useState(0),[view,setView]=useState<'2d'|'3d'>('2d');
 const [playbackEpoch,setPlaybackEpoch]=useState(0);
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[videoUrl,setVideoUrl]=useState<string|null>(null),[offset,setOffset]=useState(''),[videoMessage,setVideoMessage]=useState('');
 const videoRef=useRef<HTMLVideoElement>(null);
 useEffect(()=>()=>{if(videoUrl)URL.revokeObjectURL(videoUrl);},[videoUrl]);
 const bounds=useMemo(()=>displayBounds(sequence),[sequence]);
 const motion=useMotionOverlay(sequence,cursor,bounds);
 const coverage=useMemo(()=>poseCoverage(sequence),[sequence]);
 const frame=frameAt(sequence,cursor),raw=frame?.joints??{},pose=displayPose(raw,bounds),end=sequence.frames.at(-1)!.offsetMs;
 const left=kneeAngle(raw,'left'),right=kneeAngle(raw,'right');
 const format=(v:number|null)=>v===null?'Unavailable':v.toFixed(1)+'°';
 async function load(file:File){
  setBusy(true);setError('');
  try{
   if(file.size>8000000)throw new Error('Maximum pose file size is 8 MB');
   const next=PoseSequenceSchema.parse(JSON.parse(await file.text()));
   setSequence(next);setCursor(0);setPlaybackEpoch(n=>n+1);setVideoUrl(null);setOffset('');setVideoMessage('');
  }catch(e){setError(e instanceof Error?e.message:'Invalid sequence');}
  finally{setBusy(false);}
 }
 function seek(){
  const v=videoRef.current;
  const target=v&&offset.trim()!==''?videoSeekSeconds(cursor,Number(offset),v.duration):null;
  if(!v||target===null){setVideoMessage('Enter an explicit alignment offset and load a video containing the target time.');return;}
  v.pause();v.currentTime=target;setVideoMessage('Requested seek to '+target.toFixed(3)+' s; alignment is user supplied, not verified.');
 }
 return <div className="mt-8 space-y-5">
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Local evidence</h2>
 <label className="mt-4 block text-sm">Import pose sequence JSON<input type="file" accept=".json,application/json" disabled={busy} className="mt-2 block max-w-full" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value='';}}/></label>
 <div className="mt-4 flex flex-wrap gap-3"><button type="button" disabled={busy} className="rounded border border-white/20 px-3 py-2 text-sm" onClick={()=>{setSequence(referenceSequence());setCursor(0);setPlaybackEpoch(n=>n+1);setVideoUrl(null);setOffset('');setError('');setVideoMessage('');}}>Reset reference</button><button type="button" className="rounded border border-cyan/50 px-3 py-2 text-sm" onClick={()=>downloadLocalJson('reference-pose-sequence.json',referenceSequence())}>Export example format</button></div>
 {error&&<p role="alert" className="mt-3 max-h-32 overflow-auto break-words text-xs text-amber-300">{error}</p>}
 <p className="mt-4 text-sm text-text-secondary">Evidence: {sequence.evidence} (unverified import label) · {sequence.coordinateFrame} · {sequence.modelVersion} · {sequence.frames.length} frames. No upload or persistence.</p></section>
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Observation coverage</h2><p className="mt-3 text-sm">Usable frames {coverage.usable}/{coverage.count} · Left knee {coverage.left}/{coverage.count} · Right knee {coverage.right}/{coverage.count} · Largest adjacent sample gap {coverage.largestGapMs} ms</p><details className="mt-3 text-sm"><summary>Joint availability</summary><div className="mt-3 grid gap-2 sm:grid-cols-2">{coverage.joints.map(j=><div key={j.joint} className="flex justify-between gap-3"><span>{j.joint}</span><span>{j.available}/{j.total}</span></div>)}</div></details><p className="mt-3 text-xs text-text-secondary">Counts are sample-level coverage, not accuracy, time-weighted visibility or calibrated confidence.</p></section>
 <div className="grid gap-5 lg:grid-cols-2">
 <section className="rounded-xl border border-white/15 bg-[#0b111a] p-4"><div className="flex gap-2">{(['2d','3d'] as const).map(v=><button key={v} type="button" aria-pressed={v===view} className="rounded border border-white/20 px-3 py-2 text-sm" onClick={()=>setView(v)}>{v==='2d'?'Schematic':'3D orbit'}</button>)}</div>
 <div className="mt-3 h-72">{view==='3d'?<Boundary><BodyScene pose={pose} showSegments local={sequence.evidence!=='illustrative'} motion={motion.overlay}/></Boundary>:<BodyDiagram pose={pose} focus="all" azimuth={24} envelope={false} local={sequence.evidence!=='illustrative'} motion={motion.overlay}/>}</div>
 <details className="mb-4 text-sm"><summary className="cursor-pointer text-[#bad9cc]">Detailed joint measurements</summary><div className="mt-3"><JointInspector pose={raw} focus="all" local={sequence.evidence!=='illustrative'}/></div></details>
 <label className="block text-sm">Pose time: {cursor} ms<input type="range" className="block w-full accent-teal-300" min={0} max={Math.max(1,end)} step={1} disabled={end===0} value={cursor} onChange={e=>setCursor(Number(e.target.value))}/></label>
 <div className="mt-3 space-y-3"><PlaybackControls key={playbackEpoch} cursor={cursor} end={end} onSeek={setCursor} disabled={busy}/><OverlayControls state={motion}/></div>
 <p className="mt-3 text-sm" aria-live="polite">{frame?'Source frame: '+frame.offsetMs+' ms · '+Object.keys(pose).length+'/15 joints':'No frame within 250 ms; missing data is not interpolated.'}</p><p className="mt-2 text-sm">Left knee: {format(left)} · Right knee: {format(right)}</p><p className="mt-2 text-xs text-text-secondary">Display rescaled once for the sequence; angles computed from original coordinates. Not force or muscle activation.</p></section>
 <section className="rounded-xl border border-white/15 p-4"><h2 className="text-xl">Optional source video</h2><label className="mt-3 block text-sm">Choose local video<input type="file" accept="video/*" disabled={busy} className="mt-2 block max-w-full" onChange={e=>{const f=e.target.files?.[0];if(f){setVideoUrl(URL.createObjectURL(f));setOffset('');setVideoMessage('');}e.target.value='';}}/></label>
 {videoUrl&&<video key={videoUrl} ref={videoRef} src={videoUrl} controls muted preload="metadata" className="mt-4 max-h-72 w-full" />}
 <label className="mt-4 block text-sm">Video time at pose zero (ms)<input type="number" step="1" value={offset} onChange={e=>setOffset(e.target.value)} className="mt-2 block w-full rounded border border-white/20 bg-[#101820] p-2" placeholder="Explicit offset required"/></label>
 <button type="button" className="mt-3 rounded border border-cyan/50 px-4 py-2 text-sm" disabled={!videoUrl} onClick={seek}>Seek video to pose time</button><button type="button" className="ml-2 mt-3 rounded border border-white/20 px-4 py-2 text-sm" onClick={()=>{setVideoUrl(null);setOffset('');setVideoMessage('');}}>Detach video</button>
 <p role="status" className="mt-3 text-xs text-text-secondary">{videoMessage||'No automatic synchronization or source identity verification. Files stay on this device.'}</p></section>
 </div><MotionTimeline sequence={sequence} cursor={cursor} onSeek={setCursor}/><MovementWindows sequence={sequence} cursor={cursor} onSeek={setCursor}/><SegmentConsistency sequence={sequence}/></div>;
}
