import type { Metadata } from 'next';
import Link from 'next/link';
import NeuralLab from '@/components/twin/NeuralLab';

export const metadata: Metadata = {
  title: 'Neural Observatory',
  description: 'Interactive neural-model illustration and reproducible reversal-learning experiment.',
  alternates: { canonical: '/twin/brain' },
};
export default function BrainPage() {
  return <div className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-10">
    <Link href="/twin" className="font-mono text-xs text-cyan underline underline-offset-4">Living Twin / brain</Link>
    <h1 className="mt-4 text-4xl font-light tracking-tight sm:text-6xl">Neural Observatory</h1>
    <p className="mt-4 max-w-3xl text-text-secondary">An experimental interface for studying decisions and neural dynamics. The current network is schematic and the agent is synthetic; neither is a reconstruction of personal brain activity.</p>
    <nav aria-label="Related twin modules" className="mt-5 flex flex-wrap gap-5 text-sm text-cyan"><Link href="/twin/atlas">Behavioral atlas</Link><Link href="/twin/simulator">Fit a behavioral policy</Link><Link href="/twin/gym">Experiment library</Link></nav>
    <NeuralLab />
  </div>;
}
