'use client';
import {useState} from 'react';
import {discountProtocol,fitDiscount,type DiscountResponse} from '@/lib/twin/experiments';
import {downloadLocalJson} from '@/lib/twin/localExport';
export default function DiscountLab(){
 const [seed,setSeed]=useState(42);
 const [rows,setRows]=useState<DiscountResponse[]>([]);
 const protocol=discountProtocol(seed), trial=protocol[rows.length];
 const fit=trial?null:fitDiscount(rows,seed);
 return <section className="mt-8 rounded-2xl border border-white/15 p-6"><p className="font-mono text-xs text-cyan">02 / Temporal preference</p><h2 className="mt-2 text-2xl">Delay discounting</h2><p className="mt-3 text-sm text-text-secondary">Choose hypothetical points now or later. Nothing is paid. This is a self-paced demonstration, not an incentivized or validated research protocol.</p>
 <p className="mt-5 text-sm">Completed {rows.length}/{protocol.length} · seed {seed}</p>
 {trial?<div className="mt-5 grid gap-3 sm:grid-cols-2">{(['now','later'] as const).map(choice=><button type="button" key={choice} className="rounded-xl border border-cyan/50 p-5 text-left hover:border-cyan" onClick={()=>setRows([...rows,{...trial,choice}])}><span className="block text-2xl">{choice==='now'?trial.immediate:trial.delayed} points</span><span className="text-sm text-text-secondary">{choice==='now'?'Now':'In '+trial.days+' days'}</span></button>)}</div>:<div className="mt-5" aria-live="polite"><p>Exploratory fitted discount rate: {fit?.k} / day</p><p className="mt-2 text-sm text-text-secondary">In-sample loss {fit?.trainingLoss.toFixed(3)}. Sensitivity is fixed at 8; no holdout or uncertainty estimate. This is not a personality score.</p><button type="button" className="mt-4 rounded border border-cyan/50 px-4 py-2" onClick={()=>downloadLocalJson('delay-discounting-demo.json',{schemaVersion:1,task:'delay-discounting-demo',seed,rows,fit})}>Export session</button></div>}
 <button type="button" className="mt-5 rounded border border-white/20 px-4 py-2 text-sm" onClick={()=>{setRows([]);setSeed(s=>(s+1)>>>0);}}>Reset with new seed</button></section>;
}
