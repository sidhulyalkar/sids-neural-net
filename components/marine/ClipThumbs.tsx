'use client';

import { Play } from 'lucide-react';
import type { MarineMedia } from '@/src/data/marineEncounters';
import { Stars, useTheatre } from './MarineTheatre';

const fmt = (s: number) =>
  s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : `${Math.round(s)} s`;

/** The species' other rated clips: posters that open in the theatre. */
export function ClipThumbs({ media, name }: { media: MarineMedia[]; name: string }) {
  const theatre = useTheatre();
  if (!media.length) return null;
  return (
    <div className="mt-5">
      <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/35">
        more {name.toLowerCase()} encounters
      </p>
      <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
        {media.map((m) => (
          <li key={m.video}>
            <button
              type="button"
              onClick={() => theatre?.open(m.video)}
              aria-label={`Watch: ${name}${m.caption ? `, ${m.caption}` : ''}`}
              className="group block w-full text-left"
            >
              <span
                className="relative block overflow-hidden border border-white/10 bg-black"
                style={{ aspectRatio: '16 / 10' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.poster}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white/85 backdrop-blur transition group-hover:border-cyan/60 group-hover:text-cyan">
                    <Play className="ml-0.5 h-3 w-3" fill="currentColor" />
                  </span>
                </span>
                <span className="absolute bottom-1.5 right-1.5 bg-black/60 px-1 font-mono text-[8px] text-white/70">
                  {fmt(m.durationSeconds)}
                </span>
              </span>
              <Stars stars={m.stars} best={m.best} className="mt-1.5 text-[10px]" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
