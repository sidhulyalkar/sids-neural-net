'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export type WildViewerItem = {
  src: string;
  alt: string;
  width: number;
  height: number;
  title: string;
  sub?: string;
};

type ViewerContext = { open: (index: number) => void };

const Ctx = createContext<ViewerContext | null>(null);

/**
 * Full-screen photo viewer shared by a page's galleries: arrows, Esc, swipe, and focus returned
 * to the photo that opened it. Every photo on the page is one list, so the arrows walk the page.
 */
export function WildViewer({ items, children }: { items: WildViewerItem[]; children: ReactNode }) {
  const [index, setIndex] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const open = useCallback((i: number) => {
    opener.current = document.activeElement as HTMLElement | null;
    setIndex(i);
  }, []);
  const close = useCallback(() => {
    setIndex(null);
    opener.current?.focus();
  }, []);
  const step = useCallback(
    (by: number) => setIndex((i) => (i === null ? i : (i + by + items.length) % items.length)),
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

  return (
    <Ctx.Provider value={value}>
      {children}
      {item && index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-[80] flex flex-col bg-black/95"
          onTouchStart={(e) => {
            touchX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchX.current;
            const end = e.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < 40) return;
            step(end < start ? 1 : -1);
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
            <span>
              {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
            <button
              ref={closeButton}
              type="button"
              onClick={close}
              className="flex h-9 w-9 items-center justify-center text-white/60 transition hover:text-cyan"
              aria-label="Close"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-12">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={item.src}
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              className="max-h-full max-w-full object-contain"
            />
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-white/50 transition hover:text-cyan"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-white/50 transition hover:text-cyan"
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
          <div className="px-4 pb-5 pt-3 text-center">
            <p className="text-base font-light text-white">{item.title}</p>
            {item.sub && <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">{item.sub}</p>}
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

/** A photo thumbnail that opens the page's viewer at `index`. */
export function WildOpen({
  index,
  label,
  className,
  children,
}: {
  index: number;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ctx = useContext(Ctx);
  return (
    <button
      type="button"
      onClick={() => ctx?.open(index)}
      aria-label={label}
      className={`group block w-full cursor-zoom-in overflow-hidden border border-white/10 bg-black text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-cyan ${className ?? ''}`}
    >
      {children}
    </button>
  );
}
