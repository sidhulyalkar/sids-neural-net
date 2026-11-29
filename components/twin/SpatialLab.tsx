'use client';
import {useState} from 'react';
import {spatialProtocol,spatialScore,type SpatialResponse} from '@/lib/twin/spatial';
import {downloadLocalJson} from '@/lib/twin/localExport';
export default function SpatialLab(){
 const [seed,setSeed]=useState(71),[rows,setRows]=useState<SpatialResponse[]>([]),[phase,setPhase]=useState<'study'|'recall'>('study'),[selected,setSelected]=useState<number[]>([]);
 const protocol=spatialProtocol(seed),trial=protocol[rows.length],result=spatialScore(seed,rows);
 function toggle(n:number){setSelected(old=>old.includes(n)?old.filter(x=>x!==n):old.length<trial.load?[...old,n]:old);}
 return <section className="mt-8 rounded-2xl border border-white/15 p-6"><p className="font-mono text-xs text-cyan">03 / Spatial recall</p><h2 className="mt-2 text-2xl">Spatial pattern memory</h2><p className="mt-3 text-sm text-text-secondary">Study the highlighted cells, hide them, then select the same number of cells. Twelve trials vary the number of targets. Self-paced exposure; no reaction-time or working-memory capacity claim.</p>
 <p className="mt-5 text-sm">Trial {Math.min(rows.length+1,protocol.length)}/{protocol.length} · seed {seed}</p>
 {trial?<><p className="mt-3 text-sm" aria-live="polite">{phase==='study'?'Study '+trial.load+' highlighted cells':'Recall '+trial.load+' cells · selected '+selected.length}</p>
 <div className="mt-4 grid max-w-xs grid-cols-4 gap-2">{Array.from({length:16},(_,n)=>{
  const active=phase==='study'?trial.targets.includes(n):selected.includes(n);
  return <button type="button" key={n} disabled={phase==='study'} aria-label={'Cell '+(Math.floor(n/4)+1)+', '+(n%4+1)+(phase==='study'?(active?' highlighted':' empty'):'')} aria-pressed={active} onClick={()=>toggle(n)} className={'aspect-square rounded-lg border '+(active?'border-teal-200 bg-teal-300/60':'border-white/20 bg-white/5')}/>;
 })}</div>
 {phase==='study'?<button type="button" className="mt-4 rounded bg-teal-300 px-4 py-2 text-sm font-semibold text-slate-950" onClick={()=>setPhase('recall')}>Hide pattern</button>:<button type="button" disabled={selected.length!==trial.load} className="mt-4 rounded bg-teal-300 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-40" onClick={()=>{setRows([...rows,{index:trial.index,selected:[...selected].sort((a,b)=>a-b)}]);setSelected([]);setPhase('study');}}>Submit recall</button>}</>:<div className="mt-5"><h3 className="text-lg">Session complete</h3><table className="mt-3 w-full text-left text-sm"><thead><tr><th>Load</th><th>Exact</th><th>Mean hits</th><th>Chance hits</th></tr></thead><tbody>{result.byLoad.map(r=><tr key={r.load}><td>{r.load}</td><td>{r.exact}/{r.count}</td><td>{r.meanHits?.toFixed(2)}</td><td>{r.chanceHits.toFixed(2)}</td></tr>)}</tbody></table><button type="button" className="mt-4 rounded border border-cyan/50 px-4 py-2 text-sm" onClick={()=>downloadLocalJson('spatial-recall-demo.json',{schemaVersion:1,task:'spatial-recall-demo',seed,protocol,rows,result,timing:'self-paced; uncalibrated'})}>Export spatial session</button></div>}
 <button type="button" className="mt-5 rounded border border-white/20 px-4 py-2 text-sm" onClick={()=>{setRows([]);setSelected([]);setPhase('study');setSeed(s=>(s+1)>>>0);}}>Reset spatial task</button></section>;
}
