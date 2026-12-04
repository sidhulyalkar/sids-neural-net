'use client';
import {useState} from 'react';
import {observationKey,recallSummary} from '@/lib/twin/observations';
import {emptyRegistry,mergeRegistry,withdrawObservation,type Registry} from '@/lib/twin/registry';
import SharedEvidence from './SharedEvidence';
import {downloadLocalJson} from '@/lib/twin/localExport';
export default function RegistryLab(){
 const [registry,setRegistry]=useState<Registry>(emptyRegistry);
 const rows=registry.observations;
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [filter,setFilter]=useState('all');
 const recall=recallSummary(rows);
 async function load(file:File){
  setBusy(true);setError('');
  try{
   if(file.size>1000000)throw new Error('Maximum file size is 1 MB');
   const data:unknown=JSON.parse(await file.text());
   setRegistry(mergeRegistry(registry,data));
  }catch(e){setError(e instanceof Error?e.message:'Invalid bundle');}
  finally{setBusy(false);}
 }
 return <div className="mt-8 space-y-5">
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Local import / export</h2><label className="mt-4 block text-sm">Import a version 1 observation bundle or version 2 registry<input className="mt-2 block max-w-full" type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value='';}}/></label>
 <div className="mt-4 flex flex-wrap gap-3"><button disabled={busy||(!rows.length&&!registry.withdrawn.length)} type="button" className="rounded border border-cyan/50 px-4 py-2 text-sm disabled:opacity-40" onClick={()=>downloadLocalJson('twin-observations.json',registry)}>Export local registry</button><button type="button" disabled={busy} className="rounded border border-white/20 px-4 py-2 text-sm" onClick={()=>{setRegistry(emptyRegistry);setError('');}}>Clear registry and exclusions</button></div>
 {error&&<p role="alert" className="mt-3 break-words text-xs text-amber-300">{error}</p>}
 <p className="mt-4 text-sm text-text-secondary">Imports are unverified local records. Revision conflicts reject the entire import. Rates describe only the imported records, not all opportunities. Withdrawn observations stay excluded on reimport, including later revisions, until you clear this registry. Export v2 to retain exclusions; source data is not deleted. No public export exists.</p></section>
 <SharedEvidence rows={rows}/>
 <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Evidence inventory · {rows.length} · {registry.withdrawn.length} locally excluded</h2><p className="mt-3 text-sm">Recall: {recall.returned}/{recall.known} observed returns; {recall.unknown} unknown. {recall.rate===null?'No known outcomes.':'Descriptive rate among known outcomes: '+(recall.rate*100).toFixed(0)+'%.'} Not an off-leash safety assessment.</p>
 <label className="mt-4 block text-sm">Source <select className="ml-2 bg-[#101820] p-2" value={filter} onChange={e=>setFilter(e.target.value)}>{['all','motionos','woof','adventure-klip','iland'].map(s=><option key={s}>{s}</option>)}</select></label>
 <div className="mt-4 space-y-3">{rows.filter(o=>filter==='all'||o.source===filter).map(o=><details key={observationKey(o)} className="rounded border border-white/10 p-3"><summary className="cursor-pointer text-sm">{o.source} · {o.kind} · {o.id} · r{o.revision}</summary><pre className="mt-3 overflow-auto text-xs">{JSON.stringify(o,null,2)}</pre><button type="button" disabled={busy} className="mt-3 rounded border border-white/20 px-3 py-2 text-xs" onClick={()=>{try{setRegistry(withdrawObservation(registry,o));setError('');}catch(e){setError(e instanceof Error?e.message:'Withdrawal failed');}}}>Exclude this observation locally</button></details>)}</div>
 {!rows.length&&<p className="mt-4 text-sm text-text-secondary">No observations imported. Download a local command bundle from iLand or prepare a reviewed source export.</p>}</section>
 </div>;
}
