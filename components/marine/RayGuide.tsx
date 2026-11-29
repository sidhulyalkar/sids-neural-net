'use client';

import '@fontsource/patrick-hand/400.css';
import { Play } from 'lucide-react';
import type { MarineReelItem } from '@/src/data/marineEncounters';
import { Stars, useTheatre } from './MarineTheatre';

const HAND = "font-['Patrick_Hand',_'Comic_Sans_MS',_cursive]";

type Ray = {
  id: string;
  name: string;
  /** What to look for in the footage. */
  lookFor: string;
  rows: [string, string][];
};

const RAYS: Ray[] = [
  {
    id: 'manta_ray',
    name: 'Manta ray',
    lookFor: 'the two head fins either side of the mouth',
    rows: [
      ['shape', 'Huge triangle wings'],
      ['mouth', 'Right at the front, between two head fins'],
      ['tail', 'Short, and no stinger'],
      ['swims', 'Open water; hovers over cleaning stations'],
      ['eats', 'Plankton'],
    ],
  },
  {
    id: 'eagle_ray',
    name: 'Eagle ray',
    lookFor: 'the white spots and the pointed snout',
    rows: [
      ['shape', 'A diamond with a pointy, duck-bill nose and white spots'],
      ['mouth', 'Underneath'],
      ['tail', 'Very long and whippy, with a stinger near the base'],
      ['swims', '“Flies” through the middle of the water, often in groups'],
      ['eats', 'Clams, snails and crabs'],
    ],
  },
  {
    id: 'stingray',
    name: 'Stingray',
    lookFor: 'a flat disc, close to the sand',
    rows: [
      ['shape', 'Flat and round, like a pancake'],
      ['mouth', 'Underneath; its eyes are on top'],
      ['tail', 'Has a barb, used only in defence'],
      ['swims', 'Rests on the sand or glides just above it'],
      ['eats', 'Little animals buried in the sand'],
    ],
  },
];

const title = (names: string[]) => {
  const words = names.map((n, i) => (i ? n.toLowerCase() : n));
  return `${words.slice(0, -1).join(', ')} or ${words[words.length - 1]}?`;
};

/**
 * Manta, eagle ray or stingray? The rays side by side, each shown by Sid's own best clip of it,
 * with what tells them apart. Only rays he has filmed appear; it needs at least two.
 */
export function RayGuide({ best }: { best: MarineReelItem[] }) {
  const theatre = useTheatre();
  const shown = RAYS.map((ray) => ({ ray, clip: best.find((b) => b.speciesId === ray.id) })).filter(
    (r): r is { ray: Ray; clip: MarineReelItem } => !!r.clip,
  );
  if (shown.length < 2) return null;

  return (
    <section className="border-t border-white/8 py-14" aria-labelledby="ray-guide">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">field guide · from my footage</p>
      <h2 id="ray-guide" className="mt-3 text-2xl font-light tracking-tight text-white">
        {title(shown.map((r) => r.ray.name))}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45">
        They are cousins and easy to mix up, even for a computer: the search that found these clips kept calling one
        another. Look at the nose, the mouth and the tail.
      </p>
      <div className={`mt-8 grid gap-5 ${shown.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {shown.map(({ ray, clip }) => (
          <article key={ray.id} className="flex flex-col border border-white/10 bg-black/30">
            <button
              type="button"
              onClick={() => theatre?.open(clip.video)}
              aria-label={`Watch my best ${ray.name.toLowerCase()} clip`}
              className="group relative block overflow-hidden bg-black text-left"
              style={{ aspectRatio: '4 / 3' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={clip.poster}
                alt={`A ${ray.name.toLowerCase()} in my footage`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                <span className="text-[12px] leading-4 text-white/80">Look for {ray.lookFor}</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/35 bg-black/40 text-white/90 backdrop-blur transition group-hover:border-cyan/70 group-hover:text-cyan">
                  <Play className="ml-0.5 h-3.5 w-3.5" fill="currentColor" />
                </span>
              </span>
            </button>
            <div className="p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className={`${HAND} text-3xl text-[#ffe98a]`}>
                  <a href={`#${ray.id}`} className="transition hover:text-cyan">
                    {ray.name} →
                  </a>
                </h3>
                <Stars stars={clip.stars} className="text-[10px]" />
              </div>
              <dl className="mt-3 space-y-2.5">
                {ray.rows.map(([term, text]) => (
                  <div key={term} className="grid grid-cols-[3.5rem_1fr] gap-3">
                    <dt className="pt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white/35">{term}</dt>
                    <dd className="text-sm leading-5 text-white/70">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
