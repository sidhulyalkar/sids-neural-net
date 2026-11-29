import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Brain, Activity, FlaskConical, Network, Film, Database, CalendarDays, Layers3, PawPrint, Gamepad2 } from 'lucide-react';
import {publicTwin} from '@/lib/twin/public';
import TwinExplorer from '@/components/twin/TwinExplorer';

export const metadata: Metadata = {
  title: 'Living Twin',
  description: 'A research platform for personal neural dynamics, movement and shared experiences.',
  alternates: { canonical: '/twin' },
};
const research=[
 {title:'Body dynamics',description:'Articulation, geometry and the mechanics of movement.',href:'/twin/body',icon:Activity,tag:'Reference'},
 {title:'Neural observatory',description:'Explore neural systems and a decision-making model.',href:'/twin/brain',icon:Brain,tag:'Demonstration'},
 {title:'Experiment library',description:'Play tasks for learning, temporal choice and spatial recall.',href:'/twin/gym',icon:FlaskConical,tag:'Interactive'},
 {title:'Behavioral atlas',description:'Navigate event trajectories and compatible feature spaces.',href:'/twin/atlas',icon:Network,tag:'Synthetic evidence'},
 {title:'Personal calibration',description:'Fit decision policies and compare held-out predictions.',href:'/twin/simulator',icon:Layers3,tag:'Local fitting'},
];
const workspaces=[
 {title:'Motion evidence replay',description:'Inspect reconstructed joints beside a local source video.',href:'/twin/replay',icon:Film,tag:'Local'},
 {title:'Cross-session motion cohort',description:'Compare persistent geometry and pose configurations.',href:'/twin/cohort',icon:Layers3,tag:'Local'},
 {title:'Observation workspace',description:'Import, inspect and exclude versioned project evidence.',href:'/twin/registry',icon:Database,tag:'Local'},
 {title:'Activity patterns',description:'Learn historical activity priors from labeled observations.',href:'/twin/activity',icon:CalendarDays,tag:'Local'},
];
function Directory({items,label}:{items:typeof research;label:string}){
 return <nav aria-label={label} className="mt-5 grid gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2">{items.map(({title,description,href,icon:Icon,tag})=><Link key={href} href={href} className="group flex min-w-0 items-start gap-4 bg-[#101923] p-5 transition-colors hover:bg-[#192832] focus-visible:z-10 sm:p-6"><Icon className="mt-1 h-5 w-5 shrink-0 text-[#a6cabc]" aria-hidden="true"/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><h3 className="text-base font-medium text-[#edf0e8]">{title}</h3><span className="text-[11px] text-[#aabcbf]">{tag}</span></div><p className="mt-2 text-sm leading-5 text-text-secondary">{description}</p></div><ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#9ab5b2] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true"/></Link>)}</nav>;
}
export default function TwinPage() {
 return <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-8 lg:px-12">
 <header className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
 <div><p className="font-mono text-[11px] uppercase tracking-[.2em] text-[#a9cbbd]">Personal research atlas / 01</p><h1 className="mt-3 text-4xl font-light tracking-tight text-[#eef0e8] sm:text-5xl">The Living Twin</h1><p className="mt-3 max-w-xl text-base leading-7 text-text-secondary">A model of movement, decisions and experience, built from experiments and progressively refined with personal evidence.</p></div>
 <div className="max-w-sm border-l border-[#a9cbbd]/40 pl-4 text-xs leading-6 text-text-secondary"><p className="font-medium text-[#d2e2d9]">{publicTwin.state==='reviewed-summary'?'Reviewed evidence edition':'Reference edition'}</p><p>{publicTwin.model==='unfitted'?'Personal model not fitted.':'Model status: '+publicTwin.model+'.'} No live activity or EEG is published.</p></div>
 </header>
 <section className="mb-6 flex flex-col gap-3 rounded-xl border border-[#a9cbbd]/30 bg-[#101923] p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-light text-[#edf0e8]">Start collecting evidence</h2><p className="mt-1 text-sm text-text-secondary">Three short videos, guided experiments and a resumable collection checklist.</p></div><Link href="/twin/collect" className="shrink-0 rounded-lg bg-[#bad9cc] px-4 py-3 text-center text-sm font-semibold text-[#122421]">Open collection guide</Link></section>
 <TwinExplorer/>
 <section className="mt-12"><p className="font-mono text-[11px] uppercase tracking-widest text-[#a9cbbd]">01 / Explore</p><h2 className="mt-2 text-2xl font-light">Research experiences</h2><p className="mt-2 max-w-2xl text-sm text-text-secondary">Interactive models and experiments, with their evidence status visible at every step.</p><Directory items={research} label="Research experiences"/></section>
 <section className="mt-12"><p className="font-mono text-[11px] uppercase tracking-widest text-[#a9cbbd]">02 / Investigate</p><h2 className="mt-2 text-2xl font-light">Local research workspaces</h2><p className="mt-2 max-w-2xl text-sm text-text-secondary">Import and analyze files on your own device. These workspaces are not authenticated vaults and do not publish personal data.</p><Directory items={workspaces} label="Local research workspaces"/></section>
 <section className="mt-12 rounded-xl border border-white/10 bg-[#101923] p-5 sm:p-6"><p className="font-mono text-[11px] uppercase tracking-widest text-[#a9cbbd]">Evidence boundary</p><h2 className="mt-2 text-xl font-light">Personal observations are not live content</h2><p className="mt-3 text-sm leading-6 text-text-secondary">This public edition contains {publicTwin.evidence.filter(e=>e.kind!=='illustrative').length} non-illustrative evidence entries in its public manifest. The manifest is not a verification or consent system. Local pose, recall and activity imports do not modify it.</p></section>
 <section className="mt-12 border-t border-white/10 pt-7"><p className="font-mono text-[11px] uppercase tracking-widest text-[#a9cbbd]">03 / Connected experiences</p><nav aria-label="Related experiences" className="mt-4 flex flex-wrap gap-x-8 gap-y-4 text-sm text-[#c5ded4]"><Link href="/life" className="inline-flex items-center gap-2"><PawPrint className="h-4 w-4" aria-hidden="true"/>Life with Shasta</Link><Link href="/world" className="inline-flex items-center gap-2"><Gamepad2 className="h-4 w-4" aria-hidden="true"/>Sid&apos;s iLand</Link><Link href="/physiology" className="inline-flex items-center gap-2"><Activity className="h-4 w-4" aria-hidden="true"/>Physiology research</Link><Link href="/" className="inline-flex items-center gap-2"><Network className="h-4 w-4" aria-hidden="true"/>Neural atlas</Link></nav></section>
 </div>;
}
