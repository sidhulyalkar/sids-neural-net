'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play } from 'lucide-react';
import { useMediaReducedMotion } from './useMediaReducedMotion';
import type { MarineMedia } from '@/src/data/marineEncounters';
import { useTheatre } from './MarineTheatre';

/**
 * Footage that plays itself, muted and looping, only while it is on screen. The poster is
 * all that loads until then; with reduced motion it waits for a press.
 */
export function MarineClip({
  media,
  label,
  openKey,
  priority = false,
  showCaption = true,
  className = '',
}: {
  media: MarineMedia;
  label: string;
  /** clipKey of this clip, to open it in the page's viewer. */
  openKey?: string;
  priority?: boolean;
  showCaption?: boolean;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const reduceMotion = useMediaReducedMotion();
  const theatre = useTheatre();
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const theatreActive = theatre?.active ?? false;

  useEffect(() => {
    const node = frame.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && !reduceMotion) setArmed(true);
      },
      { threshold: 0.35, rootMargin: '120px 0px' },
    );
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [reduceMotion]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (visible && !theatreActive && !userPaused && (!reduceMotion || manualPlay)) void el.play().catch(() => undefined);
    else el.pause();
  }, [visible, armed, userPaused, reduceMotion, manualPlay, theatreActive]);

  const toggle = () => {
    if (!armed) {
      setArmed(true);
      setUserPaused(false);
      setManualPlay(true);
      return;
    }
    const el = video.current;
    if (!el) return;
    if (el.paused) {
      setUserPaused(false);
      setManualPlay(true);
      if (!theatreActive) void el.play().catch(() => undefined);
    } else {
      setUserPaused(true);
      el.pause();
    }
  };

  const fullscreen = () => {
    if (theatre && openKey) {
      video.current?.pause();
      theatre.open(openKey);
      return;
    }
    const el = video.current;
    if (el?.requestFullscreen) void el.requestFullscreen().catch(() => undefined);
  };

  return (
    <figure className={`group relative m-0 ${className}`}>
      <div ref={frame} className="relative overflow-hidden bg-black" style={{ aspectRatio: media.aspectRatio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={media.poster}
          alt={label}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? 'opacity-0' : 'opacity-100'}`}
        />
        {armed && (
          <video
            ref={video}
            src={media.video}
            poster={media.poster}
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 h-full w-full object-cover"
            aria-label={label}
          />
        )}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <div className="absolute bottom-3 right-3 flex gap-1.5 opacity-80 transition group-hover:opacity-100">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? `Pause ${label}` : `Play ${label}`}
            className="flex h-8 w-8 items-center justify-center border border-white/15 bg-black/45 text-white/75 backdrop-blur-md transition hover:border-cyan/50 hover:text-cyan"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" fill="currentColor" />}
          </button>
          {(armed || (theatre && openKey)) && (
            <button
              type="button"
              onClick={fullscreen}
              aria-label={`Full screen: ${label}`}
              className="flex h-8 w-8 items-center justify-center border border-white/15 bg-black/45 text-white/75 backdrop-blur-md transition hover:border-cyan/50 hover:text-cyan"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
      {showCaption && media.caption && (
        <figcaption className="mt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-white/30">
          {media.caption}
        </figcaption>
      )}
    </figure>
  );
}
