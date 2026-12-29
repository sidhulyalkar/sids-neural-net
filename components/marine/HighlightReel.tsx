'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play } from 'lucide-react';
import { useMediaReducedMotion } from './useMediaReducedMotion';
import { clipKey, type MarineReelItem } from '@/src/data/marineEncounters';
import { useTheatre } from './MarineTheatre';
import { longDate } from './MomentNotes';

const SEGMENT_SECONDS = 9; // a long clip gives way to the next animal after this

/**
 * The opening reel: the best clip of each animal, one after another, like stories. Tap the
 * edges to skip, the middle (or the expand button) to watch it full screen.
 */
export function HighlightReel({ items }: { items: MarineReelItem[] }) {
  const theatre = useTheatre();
  const reduceMotion = useMediaReducedMotion();
  const frame = useRef<HTMLDivElement | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [armedIndex, setArmedIndex] = useState<number | null>(null);
  // null until the visitor chooses: then reduced motion starts paused, everyone else playing.
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? !!reduceMotion;
  const theatreActive = theatre?.active ?? false;
  // Do not even attach a video source until the visible reel is permitted to play.
  const mayPlay = visible && !paused && !theatreActive;
  // Derive initial attachment from eligibility; retain only a clip that
  // actually began playback. No synchronous state update in an effect.
  const armed = mayPlay || armedIndex === index;
  const item = items[index];
  const single = items.length === 1;
  const segment = Math.min(item.durationSeconds || SEGMENT_SECONDS, SEGMENT_SECONDS);

  useEffect(() => {
    const node = frame.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const watcher = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (mayPlay) void el.play().catch(() => undefined);
    else el.pause();
  }, [armed, mayPlay, index]);

  const go = (by: number) => {
    setProgress(0);
    setArmedIndex(null);
    setIndex((i) => (i + by + items.length) % items.length);
  };

  const onTime = () => {
    const el = video.current;
    if (!el || single) return;
    const done = el.currentTime / segment;
    setProgress(Math.min(done, 1));
    if (done >= 1) go(1);
  };

  return (
    <div ref={frame} className="group relative aspect-[4/3] overflow-hidden bg-black sm:aspect-[1920/742]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.poster}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
      />
      {armed ? <video
        key={item.video}
        ref={video}
        src={item.video}
        poster={item.poster}
        muted
        playsInline
        loop={single}
        preload="auto"
        onPlaying={() => setArmedIndex(index)}
        onTimeUpdate={onTime}
        onEnded={() => !single && go(1)}
        aria-label={`${item.speciesName}: Sid's best clip`}
        className="absolute inset-0 h-full w-full object-contain"
      /> : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={item.poster} alt="" className="absolute inset-0 h-full w-full object-contain" />
      )}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />

      {!single && (
        <div className="absolute inset-x-4 top-4 flex gap-1.5 sm:inset-x-6" aria-hidden="true">
          {items.map((it, i) => (
            <span key={it.video} className="h-[2px] flex-1 overflow-hidden bg-white/20">
              <span
                className="block h-full bg-white/85"
                style={{ width: `${i < index ? 100 : i === index ? progress * 100 : 0}%` }}
              />
            </span>
          ))}
        </div>
      )}

      {!single && (
        <>
          <button
            type="button"
            aria-label="Previous animal"
            onClick={() => go(-1)}
            className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize"
          />
          <button
            type="button"
            aria-label="Next animal"
            onClick={() => go(1)}
            className="absolute inset-y-0 right-0 w-1/4 cursor-e-resize"
          />
        </>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-7">
        <div>
          <p className="text-2xl font-light tracking-tight text-white sm:text-4xl">{item.speciesName}</p>
          <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.2em] text-white/55">
            {[longDate(item.date), item.moment.leg?.name ?? item.moment.trip?.short].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="pointer-events-auto flex gap-1.5">
          <button
            type="button"
            onClick={() => setChoice(!paused)}
            aria-label={paused ? 'Play the reel' : 'Pause the reel'}
            className="flex h-9 w-9 items-center justify-center border border-white/15 bg-black/45 text-white/75 backdrop-blur-md transition hover:border-cyan/50 hover:text-cyan"
          >
            {paused ? <Play className="ml-0.5 h-3.5 w-3.5" fill="currentColor" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          {theatre && (
            <button
              type="button"
              onClick={() => theatre.open(clipKey(item))}
              aria-label={`Watch ${item.speciesName} full screen`}
              className="flex h-9 items-center gap-2 border border-white/15 bg-black/45 px-3 font-mono text-[9px] uppercase tracking-[0.14em] text-white/75 backdrop-blur-md transition hover:border-cyan/50 hover:text-cyan"
            >
              <Maximize2 className="h-3.5 w-3.5" /> watch
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
