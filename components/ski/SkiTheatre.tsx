'use client';

import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Layers, X } from 'lucide-react';
import type { SkiClip } from '@/src/data/ski';
import { categoryFor } from '@/src/data/skiCategories';
import { formatDate, formatSeconds, whereOf } from '@/src/data/skiFormat';
import { Stars } from './Stars';

type Theatre = { open: (id: string) => void; isOpen: boolean };
const TheatreContext = createContext<Theatre | null>(null);

export function useSkiTheatre(): Theatre | null {
  return useContext(TheatreContext);
}

const HASH = /^#clip=([\w-]+)$/;

/**
 * A full-screen viewer for every clip on the page: arrows, swipe or ← → to step, Esc to close.
 * The open clip is in the address (#clip=…), so a link opens straight to it.
 */
export function SkiTheatre({
  items,
  label,
  tone = 'snow',
  children,
}: {
  items: SkiClip[];
  label: string;
  tone?: 'snow' | 'ember';
  children: ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [sequence, setSequence] = useState(false);
  const [rate, setRate] = useState(1);
  const [failed, setFailed] = useState(false);
  const player = useRef<HTMLVideoElement | null>(null);
  const dialog = useRef<HTMLDivElement | null>(null);
  const closeButton = useRef<HTMLButtonElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const swipe = useRef<number | null>(null);

  const setHash = (id: string | null) => {
    const url = `${window.location.pathname}${window.location.search}${id ? `#clip=${id}` : ''}`;
    window.history.replaceState(window.history.state, '', url);
  };

  const open = useCallback(
    (id: string) => {
      const at = items.findIndex((item) => item.id === id);
      if (at < 0) return;
      returnFocus.current = document.activeElement as HTMLElement | null;
      setSequence(false);
      setRate(1);
      setFailed(false);
      setIndex(at);
    },
    [items]
  );
  const close = useCallback(() => {
    setIndex(null);
    setHash(null);
    requestAnimationFrame(() => returnFocus.current?.focus());
  }, []);
  const step = useCallback(
    (by: number) => {
      setSequence(false);
      setFailed(false);
      setIndex((i) => (i === null ? i : (i + by + items.length) % items.length));
    },
    [items.length]
  );

  // Open from the address on arrival, and when a #clip= link is followed on the page.
  useEffect(() => {
    const fromHash = () => {
      const match = HASH.exec(window.location.hash);
      if (match) open(match[1]);
    };
    const frame = requestAnimationFrame(fromHash);
    window.addEventListener('hashchange', fromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', fromHash);
    };
  }, [open]);

  useEffect(() => {
    if (index === null) return;
    setHash(items[index].id);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab' && dialog.current) {
        const nodes = [...dialog.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], select, video[controls]')];
        if (nodes.length && e.shiftKey && document.activeElement === nodes[0]) { e.preventDefault(); nodes[nodes.length - 1].focus(); }
        else if (nodes.length && !e.shiftKey && document.activeElement === nodes[nodes.length - 1]) { e.preventDefault(); nodes[0].focus(); }
        return;
      }
      if (e.target instanceof HTMLElement && ['VIDEO', 'SELECT', 'INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key.toLowerCase() === 's' && items[index].sequence) { setFailed(false); setSequence((v) => !v); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [index, items, close, step]);

  const value = useMemo(() => ({ open, isOpen: index !== null }), [open, index]);
  const item = index === null ? null : items[index];
  const src = item && sequence && item.sequence ? item.sequence.video : item?.video;
  const accent = tone === 'ember' ? 'text-[#ffb08a]' : 'text-cyan';
  const accentBorder = tone === 'ember' ? 'hover:border-[#ffb08a]/50 hover:text-[#ffb08a]' : 'hover:border-cyan/50 hover:text-cyan';

  return (
    <TheatreContext.Provider value={value}>
      {children}
      {item &&
        createPortal(
          <div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={`${label}: clip ${index! + 1} of ${items.length}`}
            className="fixed inset-0 z-[200] flex flex-col bg-[#03050a]/[0.97] backdrop-blur-md"
            onPointerDown={(e) => { swipe.current = e.target instanceof Element && e.target.closest('video, button, select, a') ? null : e.clientX; }}
            onPointerUp={(e) => {
              if (swipe.current === null) return;
              const dx = e.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(dx) > 60 && e.pointerType !== 'mouse') step(dx < 0 ? 1 : -1);
            }}
          >
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                <span className={accent}>{String(index! + 1).padStart(2, '0')}</span> / {String(items.length).padStart(2, '0')} · {label}
              </p>
              <button
                ref={closeButton}
                type="button"
                onClick={close}
                aria-label="Close"
                className={`flex h-9 w-9 items-center justify-center border border-white/15 text-white/70 transition ${accentBorder}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-4 overflow-y-auto px-4 pb-5 sm:px-6 lg:grid-cols-[1fr_19rem] lg:grid-rows-1">
              <div className="relative flex min-h-0 items-center justify-center">
                <video
                  key={src}
                  ref={player}
                  src={src}
                  poster={sequence ? undefined : item.poster}
                  controls
                  autoPlay
                  playsInline
                  muted
                  preload="metadata"
                  onLoadedMetadata={(e) => { e.currentTarget.playbackRate = rate; }}
                  onError={() => setFailed(true)}
                  className="max-h-full max-w-full bg-black object-contain shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]"
                  style={!sequence && item.width && item.height ? { aspectRatio: `${item.width} / ${item.height}` } : undefined}
                />
                {failed && <div role="status" className="absolute inset-x-0 top-0 bg-black/85 p-3 text-sm text-white">Video unavailable. <button type="button" className="underline" onClick={() => { setFailed(false); player.current?.load(); void player.current?.play().catch(() => undefined); }}>Retry</button></div>}
                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous clip"
                      className={`absolute left-0 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/10 bg-black/50 text-white/60 backdrop-blur transition lg:flex ${accentBorder}`}
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next clip"
                      className={`absolute right-0 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/10 bg-black/50 text-white/60 backdrop-blur transition lg:flex ${accentBorder}`}
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <aside className="min-h-0 max-h-[36svh] overflow-y-auto lg:max-h-none border-t border-white/8 pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-1">
                <p className={`font-mono text-[8px] uppercase tracking-[0.18em] ${accent} opacity-70`}>
                  {[formatDate(item.date), formatSeconds(sequence && item.sequence?.durationS ? item.sequence.durationS : item.durationS)].filter(Boolean).join(' · ')}
                </p>
                <h2 className="mt-2 text-xl font-light tracking-tight text-white">{item.title ?? 'Ski day'}</h2>
                {whereOf(item) && <p className="mt-1 text-sm text-white/40">{whereOf(item)}</p>}
                <Stars stars={item.stars} best={item.best} tone={tone} className="mt-4 font-mono text-[10px]" />

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {items.length > 1 && <><button type="button" onClick={() => step(-1)} aria-label="Previous clip" className="rounded border border-white/20 px-3 py-2 text-xs text-white lg:hidden">← Prev</button><button type="button" onClick={() => step(1)} aria-label="Next clip" className="rounded border border-white/20 px-3 py-2 text-xs text-white lg:hidden">Next →</button></>}
                  <label className="flex items-center gap-2 text-xs text-white/70">Speed
                    <select value={rate} onChange={(e) => { const next = Number(e.target.value); setRate(next); if (player.current) player.current.playbackRate = next; }} className="rounded border border-white/20 bg-black px-2 py-2 text-white">
                      {[0.25, 0.5, 1, 1.5, 2].map((r) => <option key={r} value={r}>{r}×</option>)}
                    </select>
                  </label>
                </div>
                {!sequence && item.width && item.height && <p className="mt-2 font-mono text-xs text-white/55">{item.width} × {item.height} · available export</p>}
                {item.labels.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Categories">
                    {item.labels.map((id) => {
                      const cat = categoryFor(id);
                      return (
                        <li key={id}>
                          <Link
                            href={`/photography/ski/${cat.slug}`}
                            onClick={close}
                            className={`inline-block border border-white/10 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/50 transition ${accentBorder}`}
                          >
                            {cat.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {item.sequence && (
                  <button
                    type="button"
                    onClick={() => { setFailed(false); setSequence((v) => !v); }}
                    aria-pressed={sequence}
                    className={`mt-5 flex items-center gap-2 border px-3 py-2 font-mono text-[8px] uppercase tracking-[0.14em] transition ${
                      sequence ? `border-current ${accent}` : `border-white/10 text-white/50 ${accentBorder}`
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    {sequence ? 'back to the highlight' : `full sequence · ${item.sequence.parts} parts`}
                  </button>
                )}

                {item.seen?.description && (
                  <figure className="mt-6 border-l border-white/10 pl-3">
                    <blockquote className="text-sm leading-6 text-white/55">{item.seen.description}</blockquote>
                    <figcaption className="mt-2 font-mono text-[7.5px] uppercase tracking-[0.14em] text-white/25">
                      described by {item.seen.model} · checked by Sid
                    </figcaption>
                  </figure>
                )}

                <p className="mt-8 hidden font-mono text-[7.5px] uppercase tracking-[0.16em] text-white/20 lg:block">
                  ← → step · {item.sequence ? 's sequence · ' : ''}esc close
                </p>
              </aside>
            </div>
          </div>,
          document.body
        )}
    </TheatreContext.Provider>
  );
}
