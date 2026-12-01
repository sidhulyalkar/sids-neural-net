'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Maximize2 } from 'lucide-react';
import type { SkiClip, SkiReel } from '@/src/data/ski';
import { formatSeconds } from '@/src/data/skiFormat';
import { useSkiTheatre } from './SkiTheatre';

/** Poster-first cinema. Only an explicit play or chapter action starts media. */
export function SkiHero({ reel, lead }: { reel?: SkiReel; lead?: SkiClip }) {
  const video = useRef<HTMLVideoElement | null>(null);
  const pending = useRef<number | null>(null);
  const theatre = useSkiTheatre();
  const [started, setStarted] = useState(false);
  const [now, setNow] = useState(0);
  const [failed, setFailed] = useState(false);
  const isOpen = theatre?.isOpen;
  useEffect(() => { if (isOpen) video.current?.pause(); }, [isOpen]);
  if (!reel && !lead) return null;
  const src = reel?.video ?? lead!.video;
  const poster = reel?.poster ?? lead!.poster;
  const duration = reel?.durationS ?? lead!.durationS;
  const w = reel?.width ?? lead?.width;
  const h = reel?.height ?? lead?.height;
  const seek = (t: number) => {
    const el = video.current;
    if (!el) return;
    setStarted(true);
    setFailed(false);
    if (el.error) el.load();
    if (el.readyState >= 1) el.currentTime = t;
    else pending.current = t;
    void el.play().catch(() => undefined);
  };
  return (
    <section aria-label={reel ? 'Ski compilation' : 'Featured ski film'}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">{reel ? '01 / the film' : '01 / featured line'}</p>
          <h2 className="mt-2 text-2xl font-light tracking-tight text-white sm:text-4xl">{reel ? 'Days in the mountains' : lead?.title ?? 'A line worth keeping'}</h2>
        </div>
        <p className="font-mono text-xs text-white/55">{formatSeconds(duration)}{w && h ? ' · ' + w + ' × ' + h : ''}</p>
      </div>
      <div className="relative overflow-hidden rounded-sm border border-white/15 bg-black">
        <video ref={video} src={src} poster={poster} preload="none" controls={started} playsInline
          aria-label={reel ? 'Ski compilation video' : 'Featured ski video'}
          className="block max-h-[72svh] w-full object-contain"
          style={{ aspectRatio: w && h ? w + ' / ' + h : '16 / 9' }}
          onLoadedMetadata={(e) => { if (pending.current !== null) { e.currentTarget.currentTime = pending.current; pending.current = null; } }}
          onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
          onPlay={() => setStarted(true)} onError={() => setFailed(true)}
        />
        {!started && (
          <button type="button" onClick={() => seek(0)} aria-label="Play featured film"
            className="absolute inset-0 grid place-items-center bg-black/10 transition hover:bg-black/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/60 bg-black/45 text-white backdrop-blur-sm sm:h-20 sm:w-20"><Play className="ml-1 h-7 w-7" /></span>
          </button>
        )}
        {failed && <div role="status" className="absolute inset-x-0 top-0 bg-black/85 p-4 text-sm text-white">Video unavailable. <button type="button" className="underline" onClick={() => seek(now)}>Retry playback</button></div>}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-white/55">Original framing · owner-curated footage</p>
        {!reel && lead && <button type="button" onClick={() => theatre?.open(lead.id)} className="inline-flex items-center gap-2 rounded border border-white/20 px-3 py-2 text-xs text-white hover:border-cyan"><Maximize2 className="h-4 w-4" /> Open theatre</button>}
      </div>
      {reel && reel.chapters.length > 0 && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.15em] text-white/55">Chapters / ski days</p>
          <ol className="flex gap-2 overflow-x-auto pb-2" aria-label="Ski days in the compilation">
            {reel.chapters.map((c, i) => {
              const active = started && now >= c.startS && now < (reel.chapters[i + 1]?.startS ?? duration);
              return <li key={c.startS + '-' + c.title} className="shrink-0"><button type="button" onClick={() => seek(c.startS)} aria-current={active ? 'true' : undefined}
                className={'rounded border px-3 py-2 text-left text-xs ' + (active ? 'border-cyan/60 text-cyan' : 'border-white/15 text-white/70 hover:border-white/50')}>
                <span className="block font-mono text-[10px] opacity-70">{formatSeconds(c.startS)}</span>{c.title}
              </button></li>;
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
