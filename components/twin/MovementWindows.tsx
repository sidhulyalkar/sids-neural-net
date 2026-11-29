'use client';
import {useMemo,useState} from 'react';
import {movementWindows,similarWindows,MOVEMENT_VERSION,type Side} from '@/lib/twin/movement';
import type {PoseSequence} from '@/lib/twin/poseReplay';
import {downloadLocalJson} from '@/lib/twin/localExport';
export default function MovementWindows({sequence,cursor,onSeek}:{sequence:PoseSequence;cursor:number;onSeek:(ms:number)=>void}){
 const [side,setSide]=useState<Side>('left'),[windowMs,setWindowMs]=useState(1000);
 const windows=useMemo(()=>movementWindows(sequence,side,windowMs),[sequence,side,windowMs]);
 const selected=windows.find(w=>cursor>=w.startMs&&cursor<w.endMs)??windows.at(-1);
 const neighbors=selected?similarWindows(selected,windows):[];
 const qualified=windows.filter(w=>w.meanAngleDeg!==null).length;
 const show=(n:number|null)=>n===null?'Unavailable':n.toFixed(1);
 return <section className="rounded-xl border border-white/15 p-5">
 <h2 className="text-xl">Movement windows</h2><p className="mt-3 text-sm text-text-secondary">Compare reconstructed knee-angle dynamics within this sequence. These are descriptive features, not learned motor primitives or evidence of balance skill.</p>
 <div className="mt-4 flex flex-wrap gap-4"><label className="text-sm">Knee <select value={side} onChange={e=>setSide(e.target.value==='right'?'right':'left')} className="ml-2 rounded bg-[#101820] p-2"><option value="left">Left</option><option value="right">Right</option></select></label><label className="text-sm">Window <select value={windowMs} onChange={e=>setWindowMs(Number(e.target.value))} className="ml-2 rounded bg-[#101820] p-2">{[500,1000,2000,5000].map(ms=><option key={ms} value={ms}>{ms/1000} s</option>)}</select></label></div>
 <p className="mt-4 text-sm">{qualified}/{windows.length} windows meet coverage rule (80% and at least 400 ms). No interpolation across missing samples or gaps over 250 ms.</p>
 {selected&&<div className="mt-4 rounded border border-white/15 p-4"><p className="text-sm">Selected interval: {selected.startMs}–{selected.endMs} ms · {(selected.coverage*100).toFixed(0)}% supported</p><div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"><div><p className="text-xs text-text-secondary">Mean angle (°)</p><p>{show(selected.meanAngleDeg)}</p></div><div><p className="text-xs text-text-secondary">Mean absolute angular speed (°/s)</p><p>{show(selected.meanAbsSpeedDegS)}</p></div><div><p className="text-xs text-text-secondary">Angle range (°)</p><p>{show(selected.rangeDeg)}</p></div></div><div className="mt-4 flex flex-wrap gap-2">{neighbors.map(n=><button type="button" key={n.window.startMs} onClick={()=>onSeek(n.window.startMs)} className="rounded border border-cyan/50 p-2 text-xs text-cyan">Similar: {n.window.startMs} ms · distance {n.distance.toFixed(3)}</button>)}</div><p className="mt-2 text-xs text-text-secondary">Similarity is heuristic Euclidean distance over scaled angle, angular speed and range within the same recording and knee.</p></div>}
 <button type="button" disabled={!windows.length} className="mt-4 rounded border border-white/20 px-4 py-2 text-sm disabled:opacity-40" onClick={()=>downloadLocalJson('movement-windows.json',{schemaVersion:1,visibility:'private-local',artifactId:sequence.artifactId,sessionId:sequence.sessionId,modelVersion:sequence.modelVersion,evidence:sequence.evidence,coordinateFrame:sequence.coordinateFrame,featureVersion:MOVEMENT_VERSION,side,windowMs,maxGapMs:250,windows})}>Export movement descriptors</button></section>;
}
