'use client';

import '@fontsource/patrick-hand/400.css';
import type { MarineReelItem } from '@/src/data/marineEncounters';
import { Stars, useTheatre } from './MarineTheatre';

const HAND = "font-['Patrick_Hand',_'Comic_Sans_MS',_cursive]";
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const STAMP = [
  'text-[#ffe98a] border-[#ffe98a]/60',
  'text-[#b9f0cf] border-[#b9f0cf]/60',
  'text-[#ffc8d5] border-[#ffc8d5]/60',
  'text-[#bfe2ff] border-[#bfe2ff]/60',
];

/** Every dated clip, day by day, like stamps in a dive log. */
export function Logbook({ items, places }: { items: MarineReelItem[]; places: Record<string, string> }) {
  const theatre = useTheatre();
  const days = new Map<string, MarineReelItem[]>();
  for (const item of items) {
    if (!item.date) continue;
    days.set(item.date, [...(days.get(item.date) ?? []), item]);
  }
  const ordered = [...days.entries()].sort(([a], [b]) => a.localeCompare(b));
  if (!ordered.length) return null;

  return (
    <section className="border-t border-white/8 py-14" aria-labelledby="logbook">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">logbook</p>
      <h2 id="logbook" className="mt-3 text-2xl font-light tracking-tight text-white">
        Day by day in the water
      </h2>
      <ol className="relative mb-0 ml-10 mr-0 mt-12 list-none space-y-12 border-l border-dashed border-white/15 p-0 pl-12">
        {ordered.map(([date, clips], i) => {
          const [y, m, d] = date.split('-');
          const species = [...new Map(clips.map((c) => [c.speciesId, c])).values()];
          const place = clips.map((c) => places[c.speciesId]).find(Boolean);
          return (
            <li key={date} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[5.3rem] -top-1 flex h-[4.6rem] w-[4.6rem] -rotate-[8deg] flex-col items-center justify-center rounded-full border-2 border-dashed bg-[#05070d] ${STAMP[i % STAMP.length]}`}
              >
                <span className="font-mono text-lg font-semibold leading-none">{Number(d)}</span>
                <span className="mt-0.5 font-mono text-[9px] tracking-[0.14em]">{MONTHS[Number(m) - 1]}</span>
                <span className="font-mono text-[8px] tracking-[0.14em] opacity-70">{y}</span>
              </span>
              <div>
                <p className={`${HAND} text-2xl text-white/85`}>{species.map((s) => s.speciesName).join(', ')}</p>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white/35">
                  {[place, `${clips.length} clip${clips.length > 1 ? 's' : ''}`].filter(Boolean).join(' · ')}
                </p>
                <ul className="m-0 mt-4 flex list-none flex-wrap gap-3 p-0">
                  {clips.map((clip) => (
                    <li key={clip.video}>
                      <button
                        type="button"
                        onClick={() => theatre?.open(clip.video)}
                        aria-label={`Watch: ${clip.speciesName}, ${date}`}
                        className="group block text-left"
                      >
                        <span className="block h-20 w-32 overflow-hidden border border-white/10 bg-black sm:h-24 sm:w-40">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={clip.poster}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                          />
                        </span>
                        <span className="mt-1 flex items-center justify-between gap-2">
                          <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-white/45">
                            {clip.speciesName}
                          </span>
                          <Stars stars={clip.stars} className="text-[9px]" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
