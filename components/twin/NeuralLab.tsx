'use client';
import dynamic from 'next/dynamic';
import { Component, useMemo, useState, type ReactNode } from 'react';
import { defaultPolicy, defaultProtocol, initialState, networkNodes, simulate, step, score, type Trial } from '@/lib/twin/neural';

import {collectionProtocol} from '@/lib/twin/collectionProtocol';
import {BrainDiagram} from './ReferenceDiagram';

const BrainScene = dynamic(() => import('./BrainScene'), { ssr: false, loading: () => <p className="p-6 text-sm">Loading optional 3D viewer...</p> });
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="p-6 text-sm">3D unavailable. Switch to the schematic view.</p> : this.props.children; }
}
function TrialChart({ trials }: { trials: Trial[] }) {
  const path = (key: 'probabilityA' | 'rewardA') => trials.map((t,i) => (30+i*320/Math.max(1,trials.length-1))+','+(150-t[key]*125)).join(' ');
  return <svg viewBox="0 0 370 180" className="w-full" role="img" aria-label="Synthetic agent choice probability and environment reward probability across trials">
    {[0,.25,.5,.75,1].map(v => <g key={v}><line x1="30" x2="350" y1={150-v*125} y2={150-v*125} stroke="currentColor" opacity=".15"/><text x="25" y={154-v*125} textAnchor="end" fontSize="9" fill="currentColor">{v.toFixed(2)}</text></g>)}
    <polyline points={path('rewardA')} fill="none" stroke="#d4aa78" strokeWidth="1.7" strokeDasharray="4 4"/>
    <polyline points={path('probabilityA')} fill="none" stroke="#82cbb8" strokeWidth="2.2"/>
    <text x="30" y="170" fill="currentColor" fontSize="10">Trial 1</text><text x="350" y="170" fill="currentColor" textAnchor="end" fontSize="10">Trial {trials.length}</text>
  </svg>;
}
const panel = 'rounded-2xl border border-white/15 bg-white/[.025] p-5 sm:p-6';
export default function NeuralLab() {
  const [collection,setCollection]=useState(true);
  const [selected,setSelected] = useState(0);
  const [view,setView] = useState<'schematic'|'3d'>('schematic');
  const [learningRate,setLearningRate] = useState(defaultPolicy.learningRate);
  const [sensitivity,setSensitivity] = useState(defaultPolicy.sensitivity);
  const [reversal,setReversal] = useState(defaultProtocol.reversal);
  const [seed,setSeed] = useState(defaultProtocol.seed);
  const [played,setPlayed] = useState<Trial[]>([]);
  const [start,setStart] = useState<number | null>(null);
  const [times,setTimes] = useState<number[]>([]);
  const policy = useMemo(() => (collection?defaultPolicy:{ ...defaultPolicy, learningRate, sensitivity }), [collection,learningRate,sensitivity]);
  const protocol = useMemo(() => ({ ...defaultProtocol, reversal, seed }), [reversal,seed]);
  const simulated = useMemo(() => simulate(protocol,policy), [protocol,policy]);
  const locked = start !== null;
  function choose(choice: 0|1, now: number) {
    if (start === null || played.length >= protocol.trials) return;
    const last = played.at(-1);
    const state = last ? {qa:last.qa,qb:last.qb,previous:last.choice} : initialState;
    const next = step(state,played.length,protocol,policy,choice).trial;
    setPlayed([...played,next]); setTimes([...times,now-start]); setStart(now);
  }
  function begin(now:number){
    if(collection){const next=collectionProtocol(crypto.getRandomValues(new Uint32Array(1))[0]);setSeed(next.seed);setReversal(next.reversal);}
    setStart(now);
  }
  function reset() { setPlayed([]); setTimes([]); setStart(null); }
  function download() {
    if (played.length!==protocol.trials) return;
    const payload = { schemaVersion:1, task:'probabilistic-reversal-demo', timing:'browser elapsed milliseconds; not calibrated EEG event timing', condition:collection?'concealed-v1':'open-v1', protocol, referencePolicy:policy, trials:played.map((t,i)=>({ index:t.index,choice:t.choice,reward:t.reward,elapsedMs:times[i] })), completed:played.length===protocol.trials };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const a=document.createElement('a'); a.href=url; a.download='reversal-demo.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="mt-8 space-y-5">
    <section className={panel}><h2 className="text-xl">Choose experiment mode</h2><div className="mt-3 flex flex-wrap gap-2"><button type="button" aria-pressed={collection} disabled={locked} onClick={()=>setCollection(true)} className={'rounded border px-4 py-2 text-sm '+(collection?'border-cyan text-cyan':'border-white/20')}>Collection mode</button><button type="button" aria-pressed={!collection} disabled={locked} onClick={()=>setCollection(false)} className={'rounded border px-4 py-2 text-sm '+(!collection?'border-cyan text-cyan':'border-white/20')}>Open demonstration</button></div><p className="mt-3 text-xs leading-5 text-text-secondary">{collection?'Fresh randomized seed and reversal position on Start. Reward schedule and reference policy are not displayed before or during the session. Not a blinded laboratory protocol: task logic is inspectable and timing is uncalibrated.':'Explore the known reward schedule and simulated agent. These exports are not interchangeable with collection-mode exports.'}</p></section>
    <div className={'grid gap-5 '+(collection?'':'lg:grid-cols-2')}>
      <section className={panel}>
        <p className="font-mono text-xs uppercase tracking-wider text-cyan">01 / Reference network</p>
        <h2 className="mt-2 text-xl">Spatial explorer</h2>
        <div className="mt-4 flex gap-2">{(['schematic','3d'] as const).map(v=><button key={v} type="button" aria-pressed={view===v} onClick={()=>setView(v)} className={'rounded-lg border px-3 py-2 text-sm '+(view===v?'border-cyan text-cyan':'border-white/20')}>{v==='3d'?'3D orbit':'Schematic'}</button>)}</div>
        <div className="mt-3 h-80 overflow-hidden rounded-xl bg-[radial-gradient(ellipse_at_center,#233b43,#090f17_75%)]">{view==='3d'?<SceneBoundary><BrainScene selected={selected}/></SceneBoundary>:<BrainDiagram selected={selected} links/>}</div>
        <label className="mt-4 block text-sm">Region <select value={selected} onChange={e=>setSelected(Number(e.target.value))} className="ml-2 rounded border border-white/20 bg-[#101820] p-2">{networkNodes.map((n,i)=><option key={n.id} value={i}>{n.name}</option>)}</select></label>
        <p className="mt-3 text-xs leading-5 text-text-secondary">Illustrative node positions and edges only. No source localization, anatomical mesh or measured connectivity.</p>
      </section>
      {!collection&&<section className={panel}>
        <p className="font-mono text-xs uppercase tracking-wider text-cyan">02 / Synthetic policy</p>
        <h2 className="mt-2 text-xl">Decision dynamics</h2>
        <div className="mt-4 space-y-3">
          <label className="block text-sm">Learning rate: {learningRate.toFixed(2)}<input className="block w-full accent-teal-300" type="range" min=".05" max=".95" step=".05" value={learningRate} disabled={locked} onChange={e=>setLearningRate(Number(e.target.value))}/></label>
          <label className="block text-sm">Choice sensitivity: {sensitivity}<input className="block w-full accent-teal-300" type="range" min="0" max="12" step="1" value={sensitivity} disabled={locked} onChange={e=>setSensitivity(Number(e.target.value))}/></label>
          <label className="block text-sm">Reversal after trial: {reversal}<input className="block w-full accent-teal-300" type="range" min="10" max="50" step="5" value={reversal} disabled={locked} onChange={e=>setReversal(Number(e.target.value))}/></label>
          <button type="button" disabled={locked} onClick={()=>setSeed(s=>(s+1)>>>0)} className="rounded border border-white/20 px-3 py-2 text-xs disabled:opacity-50">New seed ({seed})</button>
        </div>
        <TrialChart trials={simulated}/>
        <div className="flex flex-wrap gap-4 text-xs"><span className="text-teal-300">Solid: P(agent chooses A)</span><span className="text-amber-300">Dashed: P(reward | A)</span></div>
        <p className="mt-3 text-xs text-text-secondary">Seeded Q-learning demonstration. Not fitted to personal data.</p>
      </section>}
    </div>
    <section className={panel}>
      <p className="font-mono text-xs uppercase tracking-wider text-cyan">03 / Neural Gym</p>
      <h2 className="mt-2 text-2xl">Play the reversal experiment</h2>
      <p className="mt-3 max-w-2xl text-sm text-text-secondary">Choose A or B to earn rewards. The environment changes once. {collection?'The schedule is concealed by the interface.':'The schedule is shown above.'} Your choices remain in this browser tab unless you export them.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {start===null?<button type="button" className="rounded-lg bg-teal-300 px-5 py-3 font-semibold text-slate-950" onClick={event=>begin(event.timeStamp)}>Start session</button>:([0,1] as const).map(c=><button type="button" key={c} disabled={played.length>=protocol.trials} onClick={event=>choose(c,event.timeStamp)} className="rounded-lg border border-cyan/60 px-8 py-3 font-semibold text-cyan disabled:opacity-40">Choose {c===0?'A':'B'}</button>)}
        <button type="button" onClick={reset} className="rounded-lg border border-white/20 px-4 py-3 text-sm">Reset</button>
        <button type="button" disabled={played.length!==protocol.trials} onClick={download} className="rounded-lg border border-white/20 px-4 py-3 text-sm disabled:opacity-40">Export local trials</button>
      </div>
      <div aria-live="polite" className="mt-5 text-sm">Trials: {played.length}/{protocol.trials} · Your rewards: {score(played)}{!collection&&' · Reference rewards (same trial count): '+score(simulated.slice(0,played.length))}{played.length>0?' · Last reward: '+played.at(-1)?.reward:''}</div>
      {played.length===protocol.trials&&<p className="mt-2 text-sm text-teal-300">Session complete. Export to retain your observations, then reset to start a new session.</p>}
      <p className="mt-4 text-xs text-text-secondary">No EEG collection, identity inference, server upload or clinical assessment. Browser timings are uncalibrated.</p>
    </section>
  </div>;
}
