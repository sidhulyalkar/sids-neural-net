'use client';

import { Layers, Play } from 'lucide-react';
import type { MarineReelItem } from '@/src/data/marineEncounters';
import { Stars, useTheatre } from './MarineTheatre';
import { MomentNotes } from './MomentNotes';

const fmt = (s: number) =>
  s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : `${Math.round(s)} s`;

/**
 * Every other clip of a species, each as its own encounter: the poster opens the viewer, and
 * beside it what Sid rated, where and when it was, and what the animal was doing.
 */
export function Encounters({ items, name }: { items: MarineReelItem[]; name: string }) {
  const theatre = useTheatre();
  if (!items.length) return null;
  return (
    <div className="mt-14">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
        more {name.toLowerCase()} encounters · {items.length}
      </p>
      <ol className="m-0 mt-6 grid list-none gap-x-10 gap-y-10 p-0 md:grid-cols-2">
        {items.map((item, i) => (
          <li key={item.video} className="grid gap-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:gap-5">
            <button
              type="button"
              onClick={() => theatre?.open(item.video)}
              aria-label={`Watch ${name} encounter ${i + 2}`}
              className="group block self-start text-left"
            >
              <span
                className="relative block overflow-hidden border border-white/10 bg-black"
                style={{ aspectRatio: '4 / 3' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.poster}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-[1.05] group-hover:opacity-100"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-black/40 text-white/90 backdrop-blur transition group-hover:scale-110 group-hover:border-cyan/70 group-hover:text-cyan">
                    <Play className="ml-0.5 h-3.5 w-3.5" fill="currentColor" />
                  </span>
                </span>
                <span className="absolute bottom-2 left-2 font-mono text-[8px] uppercase tracking-[0.16em] text-white/70">
                  {String(i + 2).padStart(2, '0')}
                </span>
                <span className="absolute bottom-2 right-2 flex items-center gap-1.5 font-mono text-[8px] text-white/75">
                  {item.sequence && <Layers aria-label="has a full sequence" className="h-3 w-3" />}
                  {fmt(item.durationSeconds)}
                </span>
              </span>
            </button>
            <div className="min-w-0">
              <Stars stars={item.stars} best={item.best} className="text-xs" />
              <MomentNotes media={item} moment={item.moment} compact className="mt-2" />
              {item.sequence && (
                <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.16em] text-white/35">
                  {item.sequence.parts}-part sequence in the viewer
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
