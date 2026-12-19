'use client';

import { useRef, useState } from 'react';
import { Maximize2, Volume2, VolumeX } from 'lucide-react';
import type { SkiClip, SkiReel } from '@/src/data/ski';
import { formatSeconds } from '@/src/data/skiFormat';
import { SkiVideo } from './SkiVideo';
import { useSkiTheatre } from './SkiTheatre';

/**
 * The top of the ski page: the compilation reel when Klip made one (with a mark for each ski
 * day you can jump to), otherwise Sid's top pick.
 */
export function SkiHero({ reel, lead }: { reel?: SkiReel; lead?: SkiClip }) {
  const video = useRef<HTMLVideoElement | null>(null);
  const theatre = useSkiTheatre();
  const [muted, setMuted] = useState(true);
  const [now, setNow] = useState(0);

  if (!reel && !lead) return null;
  const src = reel ? reel.video : lead!.video;
  const poster = reel ? reel.poster : lead!.poster;
  const duration = reel ? reel.durationS : lead!.durationS;

  const seek = (t: number) => {
    const el = video.current;
    if (!el) return;
    el.currentTime = t;
    void el.play().catch(() => undefined);
  };
  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  return (
    <section aria-label={reel ? 'Ski compilation' : 'Top ski clip'} className="relative">
      <div className="relative">
        <SkiVideo
          src={src}
          poster={poster}
          alt={reel ? 'A compilation of my best ski moments, day by day' : `${lead!.title ?? 'Ski day'}: my top clip`}
          aspectRatio="21 / 9"
          priority
          onVideo={(el) => {
            video.current = el;
            if (el) el.ontimeupdate = () => setNow(el.currentTime);
          }}
          className="border border-white/8"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#03050a] via-transparent to-black/30" />
        <div className="absolute bottom-4 right-4 flex gap-1.5">
          {reel && (
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? 'Sound on' : 'Sound off'}
              className="flex h-9 w-9 items-center justify-center border border-white/15 bg-black/45 text-white/70 backdrop-blur-md transition hover:border-cyan/50 hover:text-cyan"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={() => (reel ? video.current?.requestFullscreen?.().catch(() => undefined) : theatre?.open(lead!.id))}
            aria-label="Full screen"
            className="flex h-9 w-9 items-center justify-center border border-white/15 bg-black/45 text-white/70 backdrop-blur-md transition hover:border-cyan/50 hover:text-cyan"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {reel && reel.chapters.length > 0 && (
        <div className="mt-3">
          <div className="relative h-px bg-white/10" aria-hidden="true">
            <div className="absolute inset-y-0 left-0 bg-cyan/60" style={{ width: `${Math.min(100, (now / duration) * 100)}%` }} />
          </div>
          <ol className="mt-3 flex flex-wrap gap-x-5 gap-y-2" aria-label="Ski days in the compilation">
            {reel.chapters.map((c, i) => {
              const next = reel.chapters[i + 1]?.startS ?? duration;
              const active = now >= c.startS && now < next;
              return (
                <li key={`${c.startS}-${c.title}`}>
                  <button
                    type="button"
                    onClick={() => seek(c.startS)}
                    className={`font-mono text-[8px] uppercase tracking-[0.16em] transition ${active ? 'text-cyan' : 'text-white/35 hover:text-white/70'}`}
                  >
                    <span className="text-white/25">{formatSeconds(c.startS)}</span> {c.title}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
