'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Layers, X } from 'lucide-react';
import type { FieldCard, MarineReelItem, Sticky } from '@/src/data/marineEncounters';
import { MomentNotes } from './MomentNotes';

export type TheatreNotes = Record<string, { fieldCard?: FieldCard; sticky?: Sticky }>;

type Theatre = { open: (video: string) => void };
const TheatreContext = createContext<Theatre | null>(null);

/** Open a clip in the theatre if the page has one. */
export function useTheatre(): Theatre | null {
  return useContext(TheatreContext);
}

export function Stars({ stars, best, className = '' }: { stars?: number | null; best?: boolean; className?: string }) {
  if (!stars && !best) return null;
  const n = Math.round(stars ?? 5);
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span aria-label={`Sid's rating: ${n} out of 5`} className="tracking-[0.12em] text-[#ffe98a]">
        {'★'.repeat(n)}
        <span className="text-white/20">{'★'.repeat(5 - n)}</span>
      </span>
      {best && (
        <span className="border border-[#ffe98a]/40 px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.18em] text-[#ffe98a]/80">
          sid&rsquo;s pick
        </span>
      )}
    </span>
  );
}

const fmt = (s: number) =>
  s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : `${Math.round(s)} s`;

/**
 * A full-screen viewer for every clip on the page: step through them with the arrows, a swipe
 * or the keyboard, switch to a clip's full sequence, and see the species notes beside it.
 */
export function MarineTheatre({
  items,
  notes,
  children,
}: {
  items: MarineReelItem[];
  notes: TheatreNotes;
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [sequence, setSequence] = useState(false);
  const closeButton = useRef<HTMLButtonElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const swipe = useRef<number | null>(null);

  const open = useCallback(
    (video: string) => {
      const at = items.findIndex((item) => item.video === video);
      if (at < 0) return;
      returnFocus.current = document.activeElement as HTMLElement | null;
      setSequence(false);
      setIndex(at);
    },
    [items],
  );
  const close = useCallback(() => {
    setIndex(null);
    requestAnimationFrame(() => returnFocus.current?.focus());
  }, []);
  const step = useCallback(
    (by: number) => {
      setSequence(false);
      setIndex((i) => (i === null ? i : (i + by + items.length) % items.length));
    },
    [items.length],
  );

  useEffect(() => {
    if (index === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [index, close, step]);

  const value = useMemo(() => ({ open }), [open]);
  const item = index === null ? null : items[index];
  const note = item ? notes[item.speciesId] : undefined;
  const src = item && sequence && item.sequence ? item.sequence.video : item?.video;

  return (
    <TheatreContext.Provider value={value}>
      {children}
      {item &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${item.speciesName}: clip ${index! + 1} of ${items.length}`}
            className="fixed inset-0 z-[200] flex flex-col bg-[#02040a]/[0.97] backdrop-blur-md"
            onPointerDown={(e) => (swipe.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipe.current === null) return;
              const dx = e.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(dx) > 60 && e.pointerType !== 'mouse') step(dx < 0 ? 1 : -1);
            }}
          >
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                <span className="text-cyan/70">{String(index! + 1).padStart(2, '0')}</span> /{' '}
                {String(items.length).padStart(2, '0')} · marine encounters
              </p>
              <button
                ref={closeButton}
                type="button"
                onClick={close}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center border border-white/15 text-white/70 transition hover:border-cyan/50 hover:text-cyan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid min-h-0 flex-1 gap-6 px-4 pb-5 sm:px-6 lg:grid-cols-[1fr_20rem]">
              <div className="relative flex min-h-0 items-center justify-center">
                <video
                  key={src}
                  src={src}
                  poster={sequence ? undefined : item.poster}
                  controls
                  autoPlay
                  playsInline
                  muted
                  loop
                  className="max-h-full max-w-full bg-black object-contain shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]"
                  style={{ aspectRatio: item.aspectRatio }}
                />
                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous clip"
                      className="absolute left-0 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/10 bg-black/50 text-white/70 backdrop-blur transition hover:border-cyan/50 hover:text-cyan sm:flex"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next clip"
                      className="absolute right-0 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center border border-white/10 bg-black/50 text-white/70 backdrop-blur transition hover:border-cyan/50 hover:text-cyan sm:flex"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <aside className="min-h-0 overflow-y-auto border-t border-white/10 pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-cyan/55">{item.family}</p>
                <h2 className="mt-2 text-3xl font-light tracking-tight text-white">{item.speciesName}</h2>
                <Stars stars={item.stars} best={item.best} className="mt-3 text-sm" />
                {item.caption && <p className="mt-3 text-sm leading-6 text-white/60">{item.caption}</p>}
                <MomentNotes media={item} moment={item.moment} className="mt-4" />
                <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.16em] text-white/35">
                  {fmt(sequence && item.sequence ? item.sequence.durationSeconds : item.durationSeconds)}
                  {sequence ? ' · full sequence' : ''}
                </p>
                {item.sequence && (
                  <button
                    type="button"
                    onClick={() => setSequence((s) => !s)}
                    aria-pressed={sequence}
                    className="mt-4 inline-flex items-center gap-2 border border-white/15 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/65 transition hover:border-cyan/50 hover:text-cyan aria-pressed:border-cyan/60 aria-pressed:text-cyan"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    {sequence ? 'back to the best moment' : `full sequence · ${item.sequence.parts} parts`}
                  </button>
                )}
                {note?.fieldCard && (
                  <dl className="mt-6 space-y-3 border-t border-white/10 pt-5">
                    {(
                      [
                        ['eats', note.fieldCard.eats],
                        ['grows up', note.fieldCard.growsUp],
                        ['status', note.fieldCard.status],
                      ] as const
                    )
                      .filter(([, text]) => text)
                      .map(([term, text]) => (
                        <div key={term}>
                          <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/35">{term}</dt>
                          <dd className="mt-1 text-[13px] leading-5 text-white/65">{text}</dd>
                        </div>
                      ))}
                  </dl>
                )}
                {note?.sticky && (
                  <p className="mt-6 inline-block -rotate-[1.5deg] bg-[#b9f0cf] px-4 py-3 font-['Patrick_Hand',_cursive] text-lg leading-snug text-[#25221b] shadow-lg">
                    👀 {note.sticky.text}
                  </p>
                )}
                {items.length > 1 && (
                  <div className="mt-6 flex gap-2 sm:hidden">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      className="flex flex-1 items-center justify-center gap-1 border border-white/15 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/65"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> previous
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      className="flex flex-1 items-center justify-center gap-1 border border-white/15 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/65"
                    >
                      next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
                <p className="mt-6 hidden font-mono text-[8px] uppercase tracking-[0.16em] text-white/25 lg:block">
                  ← → to step through · esc to close
                </p>
              </aside>
            </div>
          </div>,
          document.body,
        )}
    </TheatreContext.Provider>
  );
}
