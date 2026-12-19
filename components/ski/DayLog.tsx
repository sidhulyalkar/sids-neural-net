'use client';

import type { SkiDay } from '@/src/data/ski';
import { formatDate, formatSeconds, whereOf } from '@/src/data/skiFormat';
import { useSkiTheatre } from './SkiTheatre';

/** Each ski day as a line in a logbook, with its clips as a strip of frames. */
export function DayLog({ days }: { days: SkiDay[] }) {
  const theatre = useSkiTheatre();
  return (
    <ol className="divide-y divide-white/8 border-y border-white/8">
      {days.map((day, i) => (
        <li key={day.id} id={`day-${day.id}`} className="grid scroll-mt-24 gap-4 py-6 md:grid-cols-[11rem_1fr]">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-cyan/55">
              day {String(i + 1).padStart(2, '0')}
              {day.date ? ` · ${formatDate(day.date)}` : ''}
            </p>
            <h3 className="mt-1.5 text-lg font-light tracking-tight text-white">{day.title}</h3>
            {whereOf(day) && <p className="text-xs text-white/35">{whereOf(day)}</p>}
            <p className="mt-2 font-mono text-[7.5px] uppercase tracking-[0.15em] text-white/25">
              {day.clips.length} {day.clips.length === 1 ? 'clip' : 'clips'} · {formatSeconds(day.clips.reduce((s, c) => s + c.durationS, 0))}
            </p>
          </div>
          <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
            {day.clips.map((clip) => (
              <li key={clip.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => theatre?.open(clip.id)}
                  aria-label={`Play clip from ${day.title}${clip.stars ? `, rated ${Math.round(clip.stars)} of 5` : ''}`}
                  className="group relative block h-24 w-40 overflow-hidden border border-white/8 outline-none transition hover:border-white/30 focus-visible:border-cyan/70 sm:h-28 sm:w-48"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={clip.poster} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100" />
                  {clip.best && (
                    <span className="absolute left-1.5 top-1.5 border border-cyan/40 bg-black/50 px-1 font-mono text-[7px] uppercase tracking-[0.14em] text-cyan/80">
                      pick
                    </span>
                  )}
                  <span className="absolute bottom-1.5 right-1.5 bg-black/55 px-1 font-mono text-[7px] text-white/60">{formatSeconds(clip.durationS)}</span>
                </button>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
