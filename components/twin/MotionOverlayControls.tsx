'use client';
import {useEffect,useMemo,useState} from 'react';
import {observedMotion,type MotionOverlay} from '@/lib/twin/motionOverlay';
import {displayPose,type PoseSequence} from '@/lib/twin/poseReplay';
import type {displayBounds} from '@/lib/twin/poseReplay';
export function useMotionOverlay(sequence:PoseSequence|null,cursor:number,bounds:ReturnType<typeof displayBounds>|null){
 const [ghostsOn,setGhostsOn]=useState(false),[speedOn,setSpeedOn]=useState(false),[spacing,setSpacing]=useState(150);
 const observed=useMemo(()=>sequence&&(ghostsOn||speedOn)?observedMotion(sequence.frames,cursor,spacing):null,[sequence,cursor,spacing,ghostsOn,speedOn]);
 const overlay:MotionOverlay|undefined=observed&&bounds?{ghosts:ghostsOn?observed.ghostFrames.map(f=>({offsetMs:f.offsetMs,pose:displayPose(f.joints,bounds)})):[],speeds:speedOn?observed.speeds:{},speedEnabled:speedOn}:undefined;
 return {overlay,ghostsOn,setGhostsOn,speedOn,setSpeedOn,spacing,setSpacing};
}
export function OverlayControls({state}:{state:ReturnType<typeof useMotionOverlay>}){
 return <fieldset className="rounded-lg border border-white/10 p-3 text-xs"><legend className="px-1 text-sm font-medium">Motion overlays</legend><div className="flex flex-wrap gap-x-5 gap-y-2"><label className="flex min-h-9 items-center gap-2"><input type="checkbox" checked={state.ghostsOn} onChange={e=>state.setGhostsOn(e.target.checked)}/> Earlier observed poses</label><label className="flex min-h-9 items-center gap-2"><input type="checkbox" checked={state.speedOn} onChange={e=>state.setSpeedOn(e.target.checked)}/> Joint angular speed</label></div>
 {state.ghostsOn&&<label className="mt-2 block">Minimum ghost spacing<select className="mt-1 block w-full rounded bg-[#101820] p-2" value={state.spacing} onChange={e=>state.setSpacing(Number(e.target.value))}>{[100,150,250,500].map(n=><option key={n} value={n}>{n} ms</option>)}</select><span className="mt-2 block text-slate-400">{state.overlay?.ghosts.length??0} earlier poses available; source times {state.overlay?.ghosts.map(g=>g.offsetMs+' ms').join(', ')||'unavailable'}. No invented samples.</span></label>}
 {state.speedOn&&<><div className="mt-3 flex flex-wrap gap-3 text-xs">{[['#8ac5b5','0–<30'],['#d9cb89','30–<90'],['#e7a46e','90–<180'],['#ef817a','180+'],['#82949e','Unavailable']].map(([color,label])=><span key={label} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{background:color}}/>{label}</span>)}</div><p className="mt-2 text-slate-400">Degrees/s between the current and immediately preceding observed samples, for knees and elbows only. {Object.keys(state.overlay?.speeds??{}).length}/4 available. Colors are descriptive bins, not effort, injury risk or muscle activation.</p><dl className="mt-3 grid grid-cols-2 gap-2">{(['leftKnee','rightKnee','leftElbow','rightElbow'] as const).map((j,i)=>{const v=state.overlay?.speeds[j];return <div key={j} className="rounded bg-white/5 p-2"><dt className="text-slate-400">{['Left knee','Right knee','Left elbow','Right elbow'][i]}</dt><dd className="mt-1 tabular-nums">{v===undefined?'Unavailable':v.toFixed(1)+'°/s'}</dd></div>;})}</dl></>}
 </fieldset>;
}
export function PlaybackControls({cursor,end,onSeek,disabled=false}:{cursor:number;end:number;onSeek:(ms:number)=>void;disabled?:boolean}){
 const [playing,setPlaying]=useState(false),[rate,setRate]=useState(1);
 // A cancellable, nominal-rate preview. No extrapolation, audio or video synchronization.
 useEffect(()=>{
  if(!playing||disabled||cursor>=end)return;
  const timer=window.setTimeout(()=>{const next=Math.min(end,cursor+Math.round(50*rate));onSeek(next);if(next>=end)setPlaying(false);},50);
  return ()=>window.clearTimeout(timer);
 },[playing,disabled,cursor,end,rate,onSeek]);
 const active=playing&&!disabled&&cursor<end;
 return <div className="flex flex-wrap items-center gap-2 text-xs"><button type="button" disabled={disabled||end===0} className="min-h-10 rounded border border-cyan/50 px-3 disabled:opacity-40" onClick={()=>{if(active){setPlaying(false);return;}if(cursor>=end)onSeek(0);setPlaying(true);}}>{active?'Pause pose preview':'Play pose preview'}</button><button type="button" disabled={disabled} className="min-h-10 rounded border border-white/20 px-3" onClick={()=>{setPlaying(false);onSeek(0);}}>Rewind pose</button><label className="flex items-center gap-2">Preview rate<select value={rate} onChange={e=>setRate(Number(e.target.value))} className="rounded bg-[#101820] p-2">{[.25,.5,1,2].map(n=><option key={n} value={n}>{n}×</option>)}</select></label><p className="basis-full text-slate-400">Nominal playback; gaps remain empty. Not synchronized with source video.</p></div>;
}
