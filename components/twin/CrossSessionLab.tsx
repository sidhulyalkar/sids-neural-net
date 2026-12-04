'use client';
import {useMemo,useState} from 'react';
import {PoseSequenceSchema,referenceSequence,type PoseSequence} from '@/lib/twin/poseReplay';
import {assertComparable,fitGeometry,posePoints,crossSessionNeighbors} from '@/lib/twin/crossSession';
import {recordingProvenance} from '@/lib/twin/recordingProvenance';
import CohortPlot from './CohortPlot';
import {downloadLocalJson} from '@/lib/twin/localExport';
function demo(){
 const base=referenceSequence();
 return ['reference-a','reference-b','reference-c'].map((id,i)=>PoseSequenceSchema.parse({...base,sessionId:id,artifactId:id+'-clip',
  frames:base.frames.filter((_,j)=>j%(i+1)===0)}));
}
export default function CrossSessionLab(){
 const [sequences,setSequences]=useState<PoseSequence[]>([]);
 const [mode,setMode]=useState<'local'|'synthetic'>('local');
 const [confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[queryIndex,setQueryIndex]=useState(0);
 const analysis=useMemo(()=>{
  if(sequences.length<3||(!confirmed&&mode==='local'))return null;
  try{
   const geometry=fitGeometry(sequences),heldout=sequences[sequences.length-1],points=posePoints(heldout);
   return {geometry,points,heldout,error:null};
  }catch(e){return {geometry:[],points:[],heldout:null,error:e instanceof Error?e.message:'Invalid comparison'};}
 },[sequences,confirmed,mode]);
 const query=analysis?.points[queryIndex];
 const neighbors=useMemo(()=>query?crossSessionNeighbors(sequences,query):[],[sequences,query]);
 async function load(files:File[]){
  setBusy(true);setError('');
  try{
   const previous=mode==='local'?sequences:[];
   if(!files.length||previous.length+files.length>12||files.some(f=>f.size>8000000))throw new Error('Maximum 12 recordings, 8 MB each');
   const next=[...previous,...await Promise.all(files.map(async f=>PoseSequenceSchema.parse(JSON.parse(await f.text()))))];
   if(new Set(next.map(s=>s.sessionId)).size!==next.length||new Set(next.map(s=>s.artifactId)).size!==next.length)throw new Error('Distinct session and artifact IDs required');
   if(next.some(s=>s.evidence==='illustrative'))throw new Error('Illustrative sequences belong in the synthetic demo, not the local cohort');
   recordingProvenance(next);
   if(next.length>=3)assertComparable(next);
   setSequences(next);setMode('local');setConfirmed(false);setQueryIndex(0);
  }catch(e){setError(e instanceof Error?e.message:'Import failed');}finally{setBusy(false);}
 }
 function reorder(index:number){
  setSequences(old=>{const next=[...old];[next[index-1],next[index]]=[next[index],next[index-1]];return next;});
  setConfirmed(false);setQueryIndex(0);
 }
 return <div className="mt-8 space-y-5">
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Recording cohort</h2><p className="mt-3 text-sm text-text-secondary">Import separate pose sequences produced with the same estimator and coordinate convention. Put the independently recorded test session last. The application cannot verify subject identity, calibration, independence or chronology.</p>
 <div className="mt-4 flex flex-wrap gap-3"><button disabled={busy} type="button" className="rounded border border-cyan/50 px-4 py-2 text-sm" onClick={()=>{setSequences(demo());setMode('synthetic');setConfirmed(false);setQueryIndex(0);setError('');}}>Load synthetic cohort</button><button disabled={busy} type="button" className="rounded border border-white/20 px-4 py-2 text-sm" onClick={()=>{setSequences([]);setMode('local');setConfirmed(false);setQueryIndex(0);setError('');}}>Clear cohort</button></div>
 <label className="mt-4 block text-sm">Import pose sequences<input type="file" multiple accept=".json,application/json" disabled={busy} className="mt-2 block max-w-full" onChange={e=>{const files=Array.from(e.target.files??[]);if(files.length)void load(files);e.target.value='';}}/></label>
 {error&&<p role="alert" className="mt-3 max-h-40 overflow-auto break-words text-xs text-amber-300">{error}</p>}
 <p className="mt-4 text-sm">{mode==='synthetic'?'Synthetic cohort · same procedural sequence resampled':'Local cohort · unverified source metadata'} · {sequences.length} recordings</p>
 <ol className="mt-3 space-y-2">{sequences.map((s,i)=><li key={s.artifactId} className="flex flex-wrap items-center gap-2 rounded border border-white/10 p-3 text-xs"><span className="min-w-0 flex-1 break-all">{s.sessionId} · {s.artifactId} · {s.frames.length} frames · {i===sequences.length-1?'Held out':'Fit'}</span>{mode==='local'&&<><button type="button" disabled={busy||i===0} className="rounded border border-white/20 px-2 py-1 disabled:opacity-40" onClick={()=>reorder(i)}>Move up</button><button type="button" disabled={busy} className="rounded border border-white/20 px-2 py-1" onClick={()=>{setSequences(old=>old.filter((_,j)=>i!==j));setConfirmed(false);setQueryIndex(0);}}>Remove</button></>}</li>)}</ol>
 {mode==='local'&&sequences.length>=3&&<label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>{setConfirmed(e.target.checked);setQueryIndex(0);}}/>I intend these to be separate recordings of the same subject, with the last reserved for evaluation.</label>}
 {mode==='local'&&sequences.length>0&&<p className="mt-3 text-xs text-amber-200">{sequences.every(s=>s.sourceSha256)?'Source hashes present; exact duplicate original videos are rejected. Re-encoded duplicates and identity are not verified.':'Legacy exports lack source hashes. Reprocess with the updated extractor to enable duplicate-source checks.'}</p>}
 <p className="mt-3 text-xs text-text-secondary">In-memory local workspace, no upload or public model. Imported labels are not independently verified.</p></section>
 {analysis?.error&&<p role="alert" className="text-sm text-amber-300">{analysis.error}</p>}
 {analysis&&!analysis.error&&<><section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Session-balanced geometry</h2><p className="mt-3 text-sm text-text-secondary">Median of qualifying training-session medians; evaluate against the last recording without fitting to it. At least two training sessions must support a segment. Units: {analysis.heldout?.coordinateFrame==='reference-units'?'reference units':'model meters'}.</p>
 <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr><th className="p-2">Segment</th><th className="p-2">Fit support</th><th className="p-2">Fit</th><th className="p-2">Held out</th><th className="p-2">Residual</th></tr></thead><tbody>{analysis.geometry.map(g=><tr key={g.id} className="border-t border-white/10"><th scope="row" className="p-2 font-normal">{g.id}</th><td className="p-2">{g.trainingSupport}/{g.trainingSessions}</td><td className="p-2">{g.fitted?.toFixed(3)??'Unavailable'}</td><td className="p-2">{g.heldout?.toFixed(3)??'Unavailable'}</td><td className="p-2">{g.relativeResidual===null?'Unavailable':(g.relativeResidual*100).toFixed(1)+'%'}</td></tr>)}</tbody></table></div>
 <p className="mt-3 text-xs text-text-secondary">Residual measures repeatability of model estimates, not accuracy against physical anatomy.</p>
 <button type="button" disabled={mode!=='local'} className="mt-4 rounded border border-cyan/50 px-4 py-2 text-sm disabled:opacity-40" onClick={()=>downloadLocalJson('local-geometry-fit.json',{schemaVersion:1,visibility:'private-local',method:'session-median-v1',provenance:recordingProvenance(sequences),source:sequences.map(({sessionId,artifactId,modelVersion,coordinateFrame,evidence,sourceSha256})=>({sessionId,artifactId,modelVersion,coordinateFrame,evidence,sourceSha256})),geometry:analysis.geometry,validated:false})}>Export exploratory geometry report</button></section>
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Cross-recording pose retrieval</h2><p className="mt-3 text-sm text-text-secondary">Find similar complete elbow/knee angle configurations in earlier recordings. Four normalized joint angles, not a learned embedding or a movement sequence. Query frames with missing joints are excluded.</p>
 {query?<><CohortPlot sequences={sequences} query={query} onQuery={setQueryIndex}/><label className="mt-4 block text-sm">Held-out pose<select className="mt-2 block max-w-full rounded bg-[#101820] p-2" value={queryIndex} onChange={e=>setQueryIndex(Number(e.target.value))}>{analysis.points.map((p,i)=><option key={p.offsetMs} value={i}>{p.offsetMs} ms</option>)}</select></label><p className="mt-3 text-xs">Angles (left knee, right knee, left elbow, right elbow): {query.vector.map(v=>(v*180).toFixed(1)+'°').join(' · ')}</p><div className="mt-4 space-y-2">{neighbors.map(n=><div key={n.point.artifactId+':'+n.point.offsetMs} className="rounded border border-white/10 p-3 text-xs break-all">{n.point.sessionId} · {n.point.artifactId} · {n.point.offsetMs} ms · distance {n.distance.toFixed(4)}</div>)}</div>{!neighbors.length&&<p className="mt-3 text-sm">No complete training pose available.</p>}</>:<p className="mt-4 text-sm">No complete held-out pose available.</p>}
 <p className="mt-3 text-xs text-text-secondary">Maximum 300 frame-index-sampled poses per recording. Similarity is heuristic Euclidean distance; no synchronization or cross-sport validation.</p></section></>}
 </div>;
}
