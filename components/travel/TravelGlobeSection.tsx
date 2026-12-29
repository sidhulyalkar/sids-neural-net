'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Component, useMemo, useState, type ReactNode } from 'react';
import type { GlobePin, PinKind } from '@/src/data/travel';

const TravelGlobe = dynamic(() => import('./TravelGlobe').then((m) => m.TravelGlobe), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-full bg-white/[0.02]" aria-hidden="true" />,
});

/** A failed graphics context must not take down the independently usable trip list. */
class GlobeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="status" className="flex h-full w-full items-center justify-center rounded-full border border-white/10 p-8 text-center text-sm text-white/60">
      Interactive globe unavailable. Explore places using the trip list and filters.
    </div>;
  }
}

const KINDS: { kind: PinKind; label: string; mark: string }[] = [
  { kind: 'trip', label: 'Trips', mark: 'h-2.5 w-2.5 rounded-full bg-[#22d3ee] shadow-[0_0_0_3px_rgba(34,211,238,0.2)]' },
  { kind: 'day', label: 'Day trips', mark: 'h-2.5 w-2.5 rounded-full border-2 border-[#e5e7eb]' },
  { kind: 'home', label: 'Homes', mark: 'h-2 w-2 rotate-45 bg-[#fbbf24]' },
];

/** The travel globe with its legend, filters, a hover card and a plain list of every pin. */
export function TravelGlobeSection({ pins }: { pins: GlobePin[] }) {
  const router = useRouter();
  const [shown, setShown] = useState<Record<PinKind, boolean>>({ trip: true, day: true, home: true });
  const [hover, setHover] = useState<GlobePin | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const visible = useMemo(() => pins.filter((p) => shown[p.kind]), [pins, shown]);
  const card = hover ?? pins.find((p) => p.id === focusId) ?? null;

  return (
    <section aria-label="Map of places" className="grid gap-8 lg:grid-cols-12">
      <div className="relative lg:col-span-8">
        <div className="relative mx-auto aspect-square w-full max-w-[680px]">
          <GlobeBoundary><TravelGlobe pins={visible} focusId={focusId} onHover={setHover} onSelect={(p) => router.push(p.href)} /></GlobeBoundary>
          {card && (
            <div className="pointer-events-none absolute bottom-4 left-4 border border-white/10 bg-black/80 px-4 py-3 backdrop-blur">
              <p className="text-sm font-light text-white">{card.label}</p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">{card.sub}</p>
            </div>
          )}
        </div>
        <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
          drag to turn · scroll to zoom · select a pin to open it
        </p>
      </div>

      <div className="lg:col-span-4">
        <fieldset className="flex flex-wrap gap-2 border-b border-white/8 pb-5">
          <legend className="mb-3 font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">show</legend>
          {KINDS.map(({ kind, label, mark }) => (
            <button
              key={kind}
              type="button"
              aria-pressed={shown[kind]}
              onClick={() => setShown((s) => ({ ...s, [kind]: !s[kind] }))}
              className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] transition ${
                shown[kind] ? 'border-white/25 text-white/80' : 'border-white/8 text-white/30'
              }`}
            >
              <span className={mark} aria-hidden="true" />
              {label}
              <span className="text-white/30">{pins.filter((p) => p.kind === kind).length}</span>
            </button>
          ))}
        </fieldset>

        <ol className="m-0 mt-4 max-h-[520px] list-none space-y-0.5 overflow-y-auto p-0 pr-2">
          {visible.map((p) => (
            <li key={p.id}>
              <Link
                href={p.href}
                onMouseEnter={() => setFocusId(p.id)}
                onFocus={() => setFocusId(p.id)}
                className="group flex items-baseline justify-between gap-3 py-1.5 text-sm text-white/60 transition hover:text-white focus-visible:text-white"
              >
                <span className="flex items-baseline gap-2.5">
                  <span className={`${KINDS.find((k) => k.kind === p.kind)!.mark} shrink-0 translate-y-[-1px]`} aria-hidden="true" />
                  <span className="font-light">{p.label}</span>
                </span>
                <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.14em] text-white/30 group-hover:text-cyan/70">
                  {p.sub.split(' · ').pop()}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
