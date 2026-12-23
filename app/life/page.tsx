import { Metadata } from 'next';
import Link from 'next/link';
import { Mountain, Gamepad2, Utensils, Tv, Waves, Dog, Heart, Flame } from 'lucide-react';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';

export const metadata: Metadata = {
  title: 'Life',
  description: 'Adventures, interests, and life outside the lab.',
  alternates: {
    canonical: '/life',
  },
  openGraph: {
    title: 'Life | Sids Neural Net',
    description: 'Personal interests, field attention, and life outside the lab.',
    url: '/life',
  },
};

const interests = [
  { icon: Mountain, title: 'Adventure', description: 'Hiking, backpacking, trails with Shasta.', color: 'green' },
  { icon: Waves, title: 'Water Sports', description: 'Surfing, paddleboarding, California coast.', color: 'cyan' },
  { icon: Gamepad2, title: 'Gaming', description: 'Hollow Knight, Silksong, Elden Ring, Valorant, Valheim.', color: 'violet' },
  { icon: Flame, title: 'Anime', description: 'Blue Lock, Fire Force, SLF.', color: 'rose' },
  { icon: Tv, title: 'TV & Comedy', description: 'Community, South Park, Breaking Bad, Severance, The League.', color: 'green' },
  { icon: Utensils, title: 'Food', description: 'Cooking, new cuisines, local spots.', color: 'amber' },
];

export default function LifePage() {
  return (
    <ComicSectionLayout
      eyebrow="personal"
      title="life"
    >
      <div className="max-w-3xl space-y-8">
        <Link href="/twin" className="block rounded-xl border border-cyan/30 bg-cyan/[.035] p-5 hover:border-cyan/60">
          <span className="font-mono text-xs uppercase tracking-wider text-cyan">Personal research / Living Twin</span>
          <h2 className="mt-2 text-xl text-text-primary">Brain, body and shared adventures</h2>
          <p className="mt-2 text-sm text-text-secondary">Explore the neural observatory and the research behind movement, behavior and life with Shasta.</p>
        </Link>
        {/* Travels */}
        <Link
          href="/travel"
          className="node-shell group flex items-center justify-between gap-4 p-5 transition hover:border-cyan/30"
        >
          <span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/60">the story so far</span>
            <span className="mt-1 block text-lg font-light tracking-tight text-text-primary">Travels</span>
            <span className="mt-1 block text-sm text-text-secondary">
              Every trip and the places I have lived, from San Diego to Vietnam, on a globe.
            </span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-text-secondary transition group-hover:text-cyan">enter →</span>
        </Link>

        {/* Shasta Section */}
        <section className="node-shell p-5">
          <div className="flex flex-col sm:flex-row gap-5">
            <div className="flex h-32 w-32 flex-shrink-0 items-center justify-center border border-rose/20 bg-gradient-to-br from-amber/10 to-rose/10">
              <Dog className="w-12 h-12 text-rose/50" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-4 h-4 text-rose" />
                <h2 className="font-mono text-sm uppercase tracking-wide text-text-primary">Shasta</h2>
              </div>
              <p className="text-sm text-text-secondary">
                Trail scout, snow enthusiast, morale engineer.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-2 py-0.5 text-xs bg-rose/10 text-rose">Trail Expert</span>
                <span className="px-2 py-0.5 text-xs bg-amber/10 text-amber">Snow Enthusiast</span>
              </div>
            </div>
          </div>
        </section>

        {/* Travels */}
        <Link
          href="/travel"
          className="node-shell group flex items-center justify-between gap-4 p-5 transition hover:border-cyan/30"
        >
          <span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/60">the story so far</span>
            <span className="mt-1 block text-lg font-light tracking-tight text-text-primary">Travels</span>
            <span className="mt-1 block text-sm text-text-secondary">
              Every trip and the places I have lived, from San Diego to Vietnam, on a globe.
            </span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-text-secondary transition group-hover:text-cyan">enter →</span>
        </Link>

        {/* Concerts */}
        <Link
          href="/concerts"
          className="node-shell group flex items-center justify-between gap-4 p-5 transition hover:border-cyan/30"
        >
          <span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/60">set log</span>
            <span className="mt-1 block text-lg font-light tracking-tight text-text-primary">Concerts</span>
            <span className="mt-1 block text-sm text-text-secondary">
              Every show and every artist, from EDC and Electric Zoo to Houston club nights.
            </span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-text-secondary transition group-hover:text-cyan">enter →</span>
        </Link>

        {/* Lineups */}
        <Link
          href="/lineups"
          className="node-shell group flex items-center justify-between gap-4 p-5 transition hover:border-cyan/30"
        >
          <span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/60">one festival a year</span>
            <span className="mt-1 block text-lg font-light tracking-tight text-text-primary">Lineups</span>
            <span className="mt-1 block text-sm text-text-secondary">
              A flyer for every year of my listening since 2014, from Spotify Wrapped and the songs I saved.
            </span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-text-secondary transition group-hover:text-cyan">enter →</span>
        </Link>

        {/* Interests */}
        <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {interests.map((interest) => {
            const Icon = interest.icon;
            return (
              <div key={interest.title} className="border border-white/10 bg-white/[0.02] p-4">
                <Icon className="w-5 h-5 mb-2" style={{ color: `var(--${interest.color})` }} />
                <h3 className="font-mono text-xs uppercase tracking-wide text-text-primary">{interest.title}</h3>
                <p className="text-xs text-text-muted mt-1">{interest.description}</p>
              </div>
            );
          })}
        </section>
      </div>
    </ComicSectionLayout>
  );
}
