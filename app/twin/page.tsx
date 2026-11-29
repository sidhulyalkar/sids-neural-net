import type { Metadata } from 'next';
import Link from 'next/link';
import TwinExplorer from '@/components/twin/TwinExplorer';
import { publicTwin } from '@/lib/twin/public';

export const metadata: Metadata = {
  title: 'Living Twin',
  description: 'A research platform for personal neural dynamics, movement and shared experiences.',
  alternates: { canonical: '/twin' },
};
const domains = [
  { title: 'Neural observatory', description: 'Explore a schematic neural network and run a reproducible decision-policy experiment.', href: '/twin/brain', status: 'Interactive demonstration' },
  { title: 'Body dynamics', description: 'MotionOS: explore a reference joint rig and the path toward personalized Indo Board reconstruction.', href: '/twin/body', status: 'Interactive reference' },
  { title: 'Shared adventures', description: 'Woof: planned human-dog coordination, training observations and shared routines with Shasta.', href: '/life', status: 'Research direction' },
  { title: 'Experiential memory', description: 'Adventure-Klip: local reviewed clip exports and motion replay from personal videos.', href: '/twin/replay', status: 'Local evidence tools' },
];
export default function TwinPage() {
  return <div className="mx-auto max-w-5xl px-6 pb-20 pt-24 sm:px-10">
    <p className="font-mono text-xs uppercase tracking-[.24em] text-cyan">Personal systems / research atlas</p>
    <h1 className="mt-4 text-5xl font-light tracking-tight sm:text-7xl">The Living Twin</h1>
    <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-secondary">An evolving model of neural dynamics, embodied movement and shared experience. Built from experiments, not assumptions.</p>
    <p className="mt-6 border-l-2 border-cyan/40 pl-4 text-sm text-text-secondary">Public evidence: {publicTwin.state}. Personal neural model: {publicTwin.model}. No live activity or EEG is being published.</p>
    <TwinExplorer/>
    <h2 className="mt-12 text-2xl font-light">Research workspaces</h2>
    <nav aria-label="Twin research modules" className="mt-8 flex flex-wrap gap-4 text-sm"><Link href="/twin/atlas" className="rounded-lg border border-cyan/50 px-4 py-3 text-cyan">Behavioral atlas</Link><Link href="/twin/simulator" className="rounded-lg border border-cyan/50 px-4 py-3 text-cyan">Personal calibration lab</Link><Link href="/twin/gym" className="rounded-lg border border-cyan/50 px-4 py-3 text-cyan">Experiment library</Link><Link href="/twin/registry" className="rounded-lg border border-cyan/50 px-4 py-3 text-cyan">Local observation workspace</Link><Link href="/twin/replay" className="rounded-lg border border-cyan/50 px-4 py-3 text-cyan">Motion evidence replay</Link><Link href="/twin/activity" className="rounded-lg border border-cyan/50 px-4 py-3 text-cyan">Activity patterns</Link><Link href="/twin/cohort" className="rounded-lg border border-cyan/50 px-4 py-3 text-cyan">Cross-session motion cohort</Link></nav>
    <div className="mt-10 grid gap-4 sm:grid-cols-2">
      {domains.map(d => <article key={d.title} className="rounded-2xl border border-white/15 bg-white/[.025] p-6">
        <p className="font-mono text-xs text-cyan">{d.status}</p><h2 className="mt-3 text-2xl">{d.title}</h2>
        <p className="mt-3 text-sm leading-6 text-text-secondary">{d.description}</p>
        {d.href && <Link className="mt-5 inline-block text-sm text-cyan underline underline-offset-4" href={d.href}>Explore {d.title.toLowerCase()}</Link>}
      </article>)}
    </div>
    <nav aria-label="Related experiences" className="mt-10 flex flex-wrap gap-6 text-sm text-cyan"><Link href="/physiology">Physiology research</Link><Link href="/world">Sid&apos;s iLand</Link><Link href="/">Neural atlas</Link></nav>
  </div>;
}
