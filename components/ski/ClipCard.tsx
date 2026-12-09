'use client';

import { Maximize2 } from 'lucide-react';
import type { SkiClip } from '@/src/data/ski';
import { categoryFor } from '@/src/data/skiCategories';
import { formatDate, formatSeconds } from '@/src/data/skiFormat';
import { SkiVideo } from './SkiVideo';
import { Stars } from './Stars';
import { useSkiTheatre } from './SkiTheatre';

/** One clip: plays muted while on screen, opens full screen on press. */
export function ClipCard({
  clip,
  size = 'normal',
  showLabels = true,
  priority = false,
  tone = 'snow',
}: {
  clip: SkiClip;
  size?: 'normal' | 'feature';
  showLabels?: boolean;
  priority?: boolean;
  tone?: 'snow' | 'ember';
}) {
  const theatre = useSkiTheatre();
  const title = clip.title ?? 'Ski day';
  const date = formatDate(clip.date);
  return (
    <article className="group">
      <button
        type="button"
        onClick={() => theatre?.open(clip.id)}
        aria-label={`Play ${title}${date ? `, ${date}` : ''} full screen`}
        className="relative block w-full overflow-hidden border border-white/8 text-left outline-none transition duration-500 hover:border-white/25 focus-visible:border-cyan/70"
      >
        <SkiVideo
          src={clip.video}
          poster={clip.poster}
          alt={`${title}: ${clip.labels.map((id) => categoryFor(id).title.toLowerCase()).join(', ') || 'skiing'}`}
          aspectRatio={size === 'feature' ? '16 / 9' : '16 / 10'}
          priority={priority}
          className="transition duration-700 ease-out group-hover:scale-[1.015]"
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/25" />
        <span className="pointer-events-none absolute left-3 top-3 border border-white/15 bg-black/40 px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.16em] text-white/65 backdrop-blur-md">
          {formatSeconds(clip.durationS)}
          {clip.sequence ? ' · sequence' : ''}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 flex h-7 w-7 items-center justify-center border border-white/15 bg-black/40 text-white/60 opacity-0 backdrop-blur-md transition group-hover:opacity-100">
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
        </span>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
          <span className={`block font-light tracking-tight text-white ${size === 'feature' ? 'text-2xl' : 'text-base'}`}>{title}</span>
          {date && <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.16em] text-white/45">{date}</span>}
        </span>
      </button>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <Stars stars={clip.stars} best={clip.best} tone={tone} className="font-mono text-[9px]" />
        {showLabels && clip.labels.length > 0 && (
          <p className="font-mono text-[7.5px] uppercase tracking-[0.15em] text-white/30">
            {clip.labels.map((id) => categoryFor(id).title).join(' · ')}
          </p>
        )}
      </div>
    </article>
  );
}

export function ClipGrid({
  clips,
  columns = 3,
  showLabels = true,
  tone = 'snow',
}: {
  clips: SkiClip[];
  columns?: 2 | 3;
  showLabels?: boolean;
  tone?: 'snow' | 'ember';
}) {
  return (
    <div className={`grid gap-x-5 gap-y-8 sm:grid-cols-2 ${columns === 3 ? 'xl:grid-cols-3' : ''}`}>
      {clips.map((clip) => (
        <ClipCard key={clip.id} clip={clip} showLabels={showLabels} tone={tone} />
      ))}
    </div>
  );
}
