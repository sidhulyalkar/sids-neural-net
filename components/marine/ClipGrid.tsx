'use client';

import { clipKey, type MarineReelItem } from '@/src/data/marineEncounters';
import { useTheatre } from './MarineTheatre';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (date?: string) => (date ? `${Number(date.slice(8))} ${MONTHS[Number(date.slice(5, 7)) - 1]}` : '');

/**
 * The rest of an animal's clips from one trip, as a quiet strip of stills. Each opens in the
 * page's viewer; the only caption is the day it was filmed.
 */
export function ClipGrid({ items, name }: { items: MarineReelItem[]; name: string }) {
  const theatre = useTheatre();
  if (!items.length) return null;
  return (
    <ol className="m-0 mt-8 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item, i) => (
        <li key={item.video}>
          <button
            type="button"
            onClick={() => theatre?.open(clipKey(item))}
            aria-label={`Watch ${name}, ${day(item.date) || `clip ${i + 2}`}`}
            className="group block w-full text-left"
          >
            <span className="block aspect-[16/10] overflow-hidden bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.poster}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
              />
            </span>
            <span className="mt-2 block font-mono text-[8px] uppercase tracking-[0.18em] text-white/35 transition group-hover:text-cyan">
              {day(item.date)}
              {item.moment.behaviour ? ` · ${item.moment.behaviour}` : ''}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
