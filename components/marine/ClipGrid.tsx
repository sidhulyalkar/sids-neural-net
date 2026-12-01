'use client';

import { Layers } from 'lucide-react';
import { clipKey, type MarineReelItem } from '@/src/data/marineEncounters';
import { Stars, useTheatre } from './MarineTheatre';
import { longDate } from './MomentNotes';

const fmt = (s: number) =>
  s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : `${Math.round(s)} s`;

/**
 * The rest of an animal's clips, best first, as a quiet even grid. Each still opens the clip in
 * the page's viewer; under it, Sid's rating, the date, and the behaviour he confirmed.
 */
export function ClipGrid({ items, name, offset = 1 }: { items: MarineReelItem[]; name: string; offset?: number }) {
  const theatre = useTheatre();
  if (!items.length) return null;
  return (
    <div className="mt-12">
      <p className="border-b border-white/8 pb-3 font-mono text-[8px] uppercase tracking-[0.2em] text-white/35">
        more {name.toLowerCase()} · {items.length}
      </p>
      <ol className="m-0 mt-6 grid list-none grid-cols-2 gap-x-4 gap-y-7 p-0 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item, i) => (
          <li key={item.video}>
            <button
              type="button"
              onClick={() => theatre?.open(clipKey(item))}
              aria-label={`Watch ${name}, clip ${i + offset + 1}`}
              className="group block w-full text-left"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.poster}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
                />
                <span className="absolute bottom-2 right-2 flex items-center gap-1.5 font-mono text-[8px] text-white/70">
                  {item.sequence && <Layers aria-label="has a full sequence" className="h-3 w-3" />}
                  {fmt(item.durationSeconds)}
                </span>
              </span>
              <span className="mt-2.5 flex items-center justify-between gap-2">
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/40 transition group-hover:text-cyan">
                  {String(i + offset + 1).padStart(2, '0')}
                  {item.date ? ` · ${longDate(item.date)}` : ''}
                </span>
                <Stars stars={item.stars} className="text-[9px]" />
              </span>
              {item.moment.behaviour && (
                <span className="mt-1 block font-mono text-[8px] uppercase tracking-[0.16em] text-cyan/60">
                  {item.moment.behaviour}
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
