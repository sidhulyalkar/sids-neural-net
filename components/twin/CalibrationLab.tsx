'use client';
import { useState } from 'react';
import { fitSessions, syntheticSessions, SessionSchema } from '@/lib/twin/calibration';
import { rollingEvaluation } from '@/lib/twin/evaluation';
import { simulate } from '@/lib/twin/neural';
type Fit=ReturnType<typeof fitSessions>;
export default function CalibrationLab(){
 const [result,setResult]=useState<Fit|null>(null);
 const [rolling,setRolling]=useState<ReturnType<typeof rollingEvaluation>|null>(null);
 const [busy,setBusy]=useState(false);
 const [origin,setOrigin]=useState<'synthetic'|'local'>('synthetic');
 const [error,setError]=useState('');
 const [files,setFiles]=useState<File[]>([]);
 const [reversal,setReversal]=useState(30);
 function fit(data:unknown[],kind:'synthetic'|'local'){
  setResult(null);setRolling(null);setError('');setOrigin(kind);
  try{const fitResult=fitSessions(data);const evaluation=data.length>=5?rollingEvaluation(data):null;setResult(fitResult);setRolling(evaluation);}catch(e){setError(e instanceof Error?e.message:'Invalid data');}
 }
 async function importFiles(){
  setResult(null);setRolling(null);setError('');setBusy(true);
  try{
   if(files.length<3||files.length>20||files.some(f=>f.size>250000))throw new Error('Select 3–20 completed exports, each under 250 KB');
   const data=await Promise.all(files.map(async f=>SessionSchema.parse(JSON.parse(await f.text()))));
   if(data.some(s=>s.condition==='synthetic-v1'))throw Error('Use the synthetic recovery button for synthetic sessions');
   fit(data,'local');
  }catch(e){setError(e instanceof Error?e.message:'Invalid files');}finally{setBusy(false);}
 }
 const trials=result?simulate({trials:60,high:.8,reversal,seed:901},result.policy):[];
 return <div className="mt-8 space-y-5">
 <section className="rounded-2xl border border-white/15 p-5">
 <h2 className="text-xl">Fit and evaluate</h2><p className="mt-3 text-sm text-text-secondary">The last session is held out. With five or more sessions, three rolling holdouts compare against a repetition-only baseline. Parameters are selected using earlier sessions only. Input order is user supplied, not timestamp verified. Use one experiment condition per cohort; older unlabeled exports are treated as open demonstrations. This is exploratory, not a validated personal model.</p>
 <button type="button" className="mt-4 rounded bg-teal-300 px-4 py-2 font-semibold text-slate-950" disabled={busy} onClick={()=>fit(syntheticSessions(5),'synthetic')}>Run synthetic recovery</button>
 <label className="mt-5 block text-sm">Add local session exports in collection order<input className="mt-2 block max-w-full text-sm" type="file" accept=".json,application/json" multiple disabled={busy} onChange={e=>{setFiles(old=>[...old,...Array.from(e.target.files??[])].slice(0,20));setResult(null);setRolling(null);setError('');e.target.value='';}}/></label>
 <ol className="mt-3 space-y-2 text-xs">{files.map((f,i)=><li key={i} className="flex flex-wrap items-center gap-2"><span>{i+1}. {f.name}</span><button type="button" disabled={busy||i===0} className="rounded border border-white/20 px-2 py-1 disabled:opacity-40" onClick={()=>{setFiles(old=>{const n=[...old];[n[i-1],n[i]]=[n[i],n[i-1]];return n;});setResult(null);setRolling(null);}}>Move up</button><button type="button" disabled={busy} className="rounded border border-white/20 px-2 py-1" onClick={()=>{setFiles(old=>old.filter((_,j)=>j!==i));setResult(null);setRolling(null);}}>Remove</button></li>)}</ol>
 <button type="button" onClick={importFiles} disabled={busy||files.length<3} className="mt-4 rounded border border-cyan/50 px-4 py-2 text-sm text-cyan disabled:opacity-40">Fit selected sessions</button>
 {error&&<p role="alert" className="mt-4 text-sm text-amber-300">{error}</p>}
 </section>
 {result&&<section className="rounded-2xl border border-white/15 p-5"><h2 className="text-xl">Held-out evaluation · {origin==='synthetic'?'synthetic':'local, unverified'}</h2>
 <p className="mt-3 text-sm">Condition: {result.condition} · {result.trainSessions} training sessions · {result.testSessions} held-out session · {result.test.trials} held-out trials</p>
 <div className="mt-4 grid gap-3 sm:grid-cols-3">{[['Fitted',result.test.logLoss],['Chance',result.chance.logLoss],['Fixed policy',result.fixed.logLoss]].map(([name,v])=><div key={name} className="rounded border border-white/15 p-3"><p className="text-xs text-text-secondary">{name} log loss ↓</p><p className="mt-1 text-xl">{Number(v).toFixed(3)}</p></div>)}</div>
 <p className="mt-3 text-sm">Held-out Brier score: {result.test.brier.toFixed(3)}. {result.beatsBaselines?'Outperformed both reference baselines on this split.':'Did not outperform both reference baselines.'} Publication: not qualified.</p>
 <p className="mt-3 text-sm text-text-secondary">Fitted learning rate {result.policy.learningRate} · sensitivity {result.policy.sensitivity} · perseveration {result.policy.perseveration}</p>
 <label className="mt-5 block text-sm">Counterfactual reversal after trial {reversal}<input className="block w-full accent-teal-300" type="range" min="10" max="50" step="5" value={reversal} onChange={e=>setReversal(Number(e.target.value))}/></label>
 <svg viewBox="0 0 350 130" className="mt-3 w-full" role="img" aria-label="Exploratory fitted policy simulation"><polyline points={trials.map((t,i)=>(10+i*330/59)+','+(120-t.rewardA*110)).join(' ')} fill="none" stroke="#d4aa78" strokeDasharray="4 4"/><polyline points={trials.map((t,i)=>(10+i*330/59)+','+(120-t.probabilityA*110)).join(' ')} fill="none" stroke="#82cbb8" strokeWidth="2"/></svg>
 <p className="text-xs text-text-secondary">Solid: simulated choice probability; dashed: reward probability. Counterfactual output is exploratory, not an experimentally validated prediction. No neural state, reaction-time model or personal public API.</p>
 </section>}
 {rolling&&<section className="rounded-2xl border border-white/15 p-5"><h2 className="text-xl">Rolling evaluation</h2><p className="mt-3 text-sm text-text-secondary">Three chronological held-out sessions, {rolling.heldOutTrials} trials. Each fit uses only preceding sessions. Session order is supplied by you, not verified.</p><div className="mt-4 grid gap-3 sm:grid-cols-4">{rolling.pooled.map(m=><div key={m.model} className="rounded border border-white/15 p-3"><p className="text-xs">{m.model}</p><p className="mt-1 text-xl">{m.logLoss.toFixed(3)}</p><p className="text-xs text-text-secondary">Brier {m.brier.toFixed(3)}</p></div>)}</div><p className="mt-4 text-sm">Fitted policy beats all three baselines in {rolling.wins}/3 folds. No publication authority.</p><div className="mt-4 overflow-auto"><table className="w-full text-left text-xs"><thead><tr><th>Session</th><th>Fitted</th><th>Chance</th><th>Fixed</th><th>Repeat</th></tr></thead><tbody>{rolling.folds.map(f=><tr key={f.sessionIndex}><td>{f.sessionIndex}</td><td>{f.fitted.logLoss.toFixed(3)}</td><td>{f.chance.logLoss.toFixed(3)}</td><td>{f.fixed.logLoss.toFixed(3)}</td><td>{f.repetition.logLoss.toFixed(3)}</td></tr>)}</tbody></table></div></section>}
 </div>;
}
