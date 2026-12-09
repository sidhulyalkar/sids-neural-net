import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Sensory Cortex',
  description: 'A personal archive of visual, auditory and multisensory experiences.',
  alternates: { canonical: '/sensory-cortex' },
};

const branches = [
  { name: 'Visual', label: 'Still and moving light', href: '/photography', detail: 'Field imagery, motion studies and the visual archive.' },
  { name: 'Auditory', label: 'Rhythm and listening', href: '/rotation', detail: 'Explore music and the structure of listening.' },
  { name: 'Luma', label: 'From signals to sensations', href: '/sensory-cortex/luma', detail: 'A personal audiovisual environment, hardware archive and evolving engineering laboratory.' },
  { name: 'Perceptual Cortex', label: 'Interactive sensory artwork', href: '/perceptual-cortex', detail: 'Explore the existing interactive signal-fusion instrument.' },
];

export default function SensoryCortexPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-16 sm:px-10 sm:py-24">
      <Link className="text-sm text-cyan underline-offset-4 hover:underline" href="/">Return to neural atlas</Link>
      <header className="mb-12 mt-10 max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan">Personal sensory archive</p>
        <h1 className="mt-3 text-4xl font-light tracking-tight text-text-primary sm:text-6xl">Sensory Cortex</h1>
        <p className="mt-5 text-xl leading-relaxed text-text-secondary">From signals to sensations.</p>
        <p className="mt-3 leading-7 text-text-secondary">A collection of ways I experience, understand and shape the world through light, sound and computation.</p>
      </header>
      <nav aria-label="Sensory experiences" className="grid gap-4 sm:grid-cols-2">
        {branches.map((branch) => (
          <Link key={branch.href} href={branch.href} className="node-shell block p-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">
            <p className="font-mono text-xs uppercase tracking-wider text-cyan">{branch.label}</p>
            <h2 className="mt-3 text-2xl font-light text-text-primary">{branch.name}</h2>
            <p className="mt-3 leading-6 text-text-secondary">{branch.detail}</p>
          </Link>
        ))}
      </nav>
      <p className="mt-10 text-sm text-text-muted">Sensory Cortex is a personal portfolio metaphor, not a measured anatomical brain map.</p>
    </main>
  );
}
