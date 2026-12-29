'use client';

import './poster.css';
import { createPortal } from 'react-dom';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { LineupArtist, Theme, Tier } from '@/src/data/lineups';
import { artistLinks } from '@/src/data/artistLinks';
import { ArtistCard } from './ArtistCard';
import { Lettering, PosterDefs, PosterLineup } from './PosterLineup';
import { fontStyle, POSTER, type PosterStyle } from './posterStyles';
import { ShaderScene, useShaderStills } from './ShaderScene';
import type { Inks } from './shaders';
import { YearArt } from './YearArt';

export type GalleryArtist = LineupArtist & { soundcloudUrl: string; verified: boolean };
export type GalleryYear = {
  year: number;
  theme: Theme;
  tiers: { tier: Tier; artists: GalleryArtist[] }[];
  stats: { adds: number; newArtists: number; shows: number; wrappedTop?: { title: string; artist: string; trackId: string } };
  wrappedPlaylist?: string;
  mix?: { id: string; name: string };
  crates: { id: string; name: string; tracks: number; top: string[] }[];
  prep: { playlistId: string; playlistName: string; tracks: number; concertId: string; concertTitle: string }[];
  sources: ('wrapped' | 'library' | 'shows')[];
};
export type Resident = { name: string; spotify: string; years: number[] };

const spotifyArtist = (id: string) => `https://open.spotify.com/artist/${id}`;
const spotifyPlaylist = (id: string) => `https://open.spotify.com/playlist/${id}`;

/** The flyer's inks as CSS variables, so effects and layouts can use them. */
const inks = (y: GalleryYear, s: PosterStyle) =>
  ({ '--bg': y.theme.bg, '--ink': y.theme.ink, '--acc': y.theme.accent, '--i1': s.inks[0], '--i2': s.inks[1], '--i3': s.inks[2], background: s.backdrop ?? y.theme.bg, color: y.theme.ink }) as CSSProperties;

/** The playlist that best stands for a year: its Wrapped, else the biggest prep or starter playlist. */
function yearPlaylist(y: GalleryYear) {
  if (y.wrappedPlaylist) return { id: y.wrappedPlaylist, label: `My top songs ${y.year}` };
  const p = [...y.prep].sort((a, b) => b.tracks - a.tracks)[0];
  if (p) return { id: p.playlistId, label: p.playlistName };
  const c = y.crates[0];
  return c ? { id: c.id, label: c.name } : null;
}

const shaderInks = (y: GalleryYear): Inks => {
  const s = POSTER[y.year];
  return { bg: y.theme.bg, ink: y.theme.ink, acc: y.theme.accent, i1: s.inks[0], i2: s.inks[1], i3: s.inks[2] };
};
const LIGHT = new Set([2014, 2024, 2025, 2026]);

/** Pointer-driven tilt, parallax and glare, written as CSS variables on the element. */
function tiltHandlers(strength = 1) {
  const set = (el: HTMLElement, x: number, y: number, on: boolean) => {
    el.style.setProperty('--rx', `${(0.5 - y) * 9 * strength}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 12 * strength}deg`);
    el.style.setProperty('--px', String((x - 0.5) * 2));
    el.style.setProperty('--py', String((y - 0.5) * 2));
    el.style.setProperty('--gx', `${x * 100}%`);
    el.style.setProperty('--gy', `${y * 100}%`);
    el.style.setProperty('--glare', on ? '1' : '0');
  };
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse') return;
      const b = e.currentTarget.getBoundingClientRect();
      set(e.currentTarget, (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, true);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => set(e.currentTarget, 0.5, 0.5, false),
  };
}

function Texture({ s }: { s: PosterStyle }) {
  return s.texture === 'none' ? null : <div aria-hidden className={`tx tx-${s.texture}`} />;
}

function Flyer({ y, still, live, svgOnly }: { y: GalleryYear; still?: string; live: boolean; svgOnly: boolean }) {
  const s = POSTER[y.year];
  const t = y.theme;
  const heads = y.tiers[0]?.artists ?? [];
  const seconds = y.tiers[1]?.artists ?? [];
  const more = y.tiers.slice(2).reduce((n, tr) => n + tr.artists.length, 0);
  const long = t.name.length > 12;
  return (
    <div className="tilt-body relative aspect-[3/4] overflow-hidden text-left" style={inks(y, s)}>
      <div aria-hidden className="depth-far absolute inset-0">
        {still && <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${still})` }} />}
        {live && !svgOnly && <ShaderScene year={y.year} inks={shaderInks(y)} scale={0.5} />}
      </div>
      <div aria-hidden className="depth-mid absolute inset-0" style={{ opacity: svgOnly || !still ? 1 : 0.4 }}>
        <YearArt year={y.year} theme={t} density={0.7} />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5" style={{ background: `linear-gradient(to bottom, transparent, ${t.bg}d9 45%, ${t.bg})` }} />
      <div aria-hidden className="absolute inset-x-0 top-0 h-1/3" style={{ background: `linear-gradient(to bottom, ${t.bg}b3, transparent)` }} />
      <Texture s={s} />
      <div className="depth-near relative flex h-full flex-col p-3.5 sm:p-5">
        <div className="flex items-start justify-between text-[10px] tracking-[0.18em] opacity-80" style={{ ...fontStyle({ ...s.body, upper: true }), color: t.accent }}>
          <span>{t.vibe}</span>
          <span>{y.year}</span>
        </div>
        <p className={`m-0 mt-3 leading-[1.02] ${LIGHT.has(y.year) ? 'lift-light' : 'lift'} ${long ? 'text-[clamp(0.9rem,2vw,1.35rem)]' : 'text-[clamp(1.1rem,2.6vw,1.8rem)]'}`}>
          <Lettering text={t.name} s={s} />
        </p>
        <div className="mt-auto">
          <ul className="m-0 list-none space-y-0.5 p-0 text-[clamp(0.8rem,1.85vw,1.25rem)] leading-[1.05]" style={fontStyle(s.body)}>
            {heads.map((a) => (
              <li key={a.key}>{a.name}</li>
            ))}
          </ul>
          <p className="m-0 mt-2 hidden text-[11px] leading-5 opacity-75 sm:block" style={fontStyle({ ...s.body, upper: false })}>
            {seconds.map((a) => a.name).join(' · ')}
          </p>
          <p className="m-0 mt-2 font-mono text-[9px] uppercase tracking-[0.2em] opacity-55 sm:mt-3">
            <span className="sm:hidden">+ {more + seconds.length}</span>
            <span className="hidden sm:inline">+ {more}</span> more · {y.stats.shows ? `${y.stats.shows} show${y.stats.shows > 1 ? 's' : ''}` : 'no shows'}
          </p>
        </div>
      </div>
      <div aria-hidden className="tilt-glare" />
      <div aria-hidden className="tilt-sheen" />
    </div>
  );
}

export function LineupGallery({ years, residents, series }: { years: GalleryYear[]; residents: Resident[]; series: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [yearPlayer, setYearPlayer] = useState<'year' | 'mix' | null>(null);
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [sceneFailed, setSceneFailed] = useState(false);
  const pointer = useRef<[number, number]>([0.5, 0.5]);
  const jobs = useMemo(() => years.map((yr) => ({ year: yr.year, inks: shaderInks(yr) })), [years]);
  const { stills, failed: stillsFailed } = useShaderStills(jobs);
  const tilt = useMemo(() => tiltHandlers(), []);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const idx = years.findIndex((y) => y.year === open);
  const y = idx >= 0 ? years[idx] : null;
  const s = y ? POSTER[y.year] : null;

  /** Every year each artist is billed, for jumping between flyers. */
  const billed = useMemo(() => {
    const m = new Map<string, number[]>();
    for (const yr of years) for (const t of yr.tiers) for (const a of t.artists) m.set(a.spotify, [...(m.get(a.spotify) ?? []), yr.year]);
    return m;
  }, [years]);

  const show = useCallback(
    (year: number | null, artist: string | null = null) => {
      if (year !== null && open === null) returnTo.current = document.activeElement as HTMLElement;
      setOpen(year);
      setPicked(artist);
      setYearPlayer(null);
      setCopied(false);
      const hash = year === null ? '' : `#y${year}`;
      if (window.location.hash !== hash) window.history.replaceState(null, '', hash || window.location.pathname);
      if (year === null) requestAnimationFrame(() => returnTo.current?.focus());
    },
    [open],
  );

  // Open the year in the address bar (/lineups#y2019) on first load.
  useEffect(() => {
    const read = () => {
      const m = /^#y(\d{4})$/.exec(window.location.hash);
      if (m && years.some((x) => x.year === Number(m[1]))) setOpen(Number(m[1]));
    };
    const id = requestAnimationFrame(read);
    window.addEventListener('hashchange', read);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('hashchange', read);
    };
  }, [years]);

  useEffect(() => {
    if (open === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'IFRAME') return;
      if (e.key === 'Escape') show(null);
      if (e.key === 'ArrowRight' && idx < years.length - 1) show(years[idx + 1].year);
      if (e.key === 'ArrowLeft' && idx > 0) show(years[idx - 1].year);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, idx, years, show]);

  const card = useMemo(() => y?.tiers.flatMap((t) => t.artists).find((a) => a.spotify === picked) ?? null, [y, picked]);
  const pick = (id: string) => setPicked((p) => (p === id ? null : id));

  const share = async () => {
    if (!y) return;
    const url = `${window.location.origin}/lineups#y${y.year}`;
    try {
      if (navigator.share) await navigator.share({ title: `${y.theme.name} ${y.year}`, text: `${series} ${y.year}: ${y.theme.name}`, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {
      /* dismissed */
    }
  };

  const yp = y ? yearPlaylist(y) : null;

  return (
    <>
      <PosterDefs />
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 lg:grid-cols-4">
        {[...years].reverse().map((yr) => (
          <li
            key={yr.year}
            className="tilt"
            onPointerMove={tilt.onPointerMove}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(yr.year)}
            onPointerLeave={(e) => {
              tilt.onPointerLeave(e);
              setHover((h) => (h === yr.year ? null : h));
            }}
          >
            <button
              type="button"
              onClick={() => show(yr.year)}
              aria-label={`Open the ${yr.year} lineup: ${yr.theme.name}`}
              className="block w-full border border-white/10 outline-offset-4 transition-colors duration-300 hover:border-white/30"
            >
              <Flyer y={yr} still={stills.get(yr.year)} live={hover === yr.year} svgOnly={stillsFailed} />
            </button>
          </li>
        ))}
      </ul>

      {residents.length > 0 && (
        <section className="mt-16" aria-labelledby="residents-title">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">residents</p>
          <h2 id="residents-title" className="m-0 mt-2 text-2xl font-light tracking-tight text-white">
            On the most bills
          </h2>
          <ul className="m-0 mt-6 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2">
            {residents.map((r) => (
              <li key={r.spotify} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/6 pb-2">
                <a href={spotifyArtist(r.spotify)} target="_blank" rel="noreferrer" className="min-w-[9rem] text-[15px] text-white/85 hover:text-cyan">
                  {r.name}
                </a>
                <span className="flex flex-wrap gap-1">
                  {r.years.map((yr) => {
                    const th = years.find((x) => x.year === yr)!.theme;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => show(yr, r.spotify)}
                        className="px-1.5 py-0.5 font-mono text-[10px] tracking-wide transition hover:brightness-125"
                        style={{ background: th.bg, color: th.accent, boxShadow: `inset 0 0 0 1px ${th.accent}40` }}
                        aria-label={`${r.name} on the ${yr} lineup`}
                      >
                        {String(yr).slice(2)}
                      </button>
                    );
                  })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {y &&
        s &&
        createPortal(
          <div className="fixed inset-0 z-[200] overflow-y-auto bg-black/80 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && show(null)} role="presentation">
            <div role="dialog" aria-modal="true" aria-labelledby="lineup-title" className="relative mx-auto my-4 w-[min(100%-1.5rem,60rem)] overflow-hidden sm:my-10" style={inks(y, s)}>
              <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] sm:px-6" style={{ background: `${y.theme.bg}e6`, backdropFilter: 'blur(6px)' }}>
                <button type="button" disabled={idx <= 0} onClick={() => show(years[idx - 1].year)} className="disabled:opacity-20" style={{ color: y.theme.accent }}>
                  ← {idx > 0 ? years[idx - 1].year : ''}
                </button>
                <span className="hidden gap-1 sm:flex" aria-label="Years">
                  {years.map((x) => (
                    <button
                      key={x.year}
                      type="button"
                      onClick={() => show(x.year)}
                      aria-current={x.year === y.year}
                      aria-label={String(x.year)}
                      title={`${x.year} · ${x.theme.name}`}
                      className="h-1.5 w-4 transition"
                      style={{ background: x.year === y.year ? y.theme.accent : `${y.theme.ink}30` }}
                    />
                  ))}
                </span>
                <span className="flex items-center gap-4">
                  <button type="button" disabled={idx >= years.length - 1} onClick={() => show(years[idx + 1].year)} className="disabled:opacity-20" style={{ color: y.theme.accent }}>
                    {idx < years.length - 1 ? years[idx + 1].year : ''} →
                  </button>
                  <button ref={closeRef} type="button" onClick={() => show(null)} aria-label="Close" className="text-base leading-none opacity-70 hover:opacity-100">
                    ✕
                  </button>
                </span>
              </div>

              <div
                className="tilt relative overflow-hidden px-5 pb-8 pt-6 text-center sm:px-12 sm:pt-10"
                style={{ perspective: 'none' }}
                onPointerMove={(e) => {
                  tilt.onPointerMove(e);
                  const b = e.currentTarget.getBoundingClientRect();
                  pointer.current = [(e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height];
                }}
                onPointerLeave={(e) => {
                  tilt.onPointerLeave(e);
                  pointer.current = [0.5, 0.5];
                }}
              >
                <div aria-hidden className="depth-far absolute inset-0">
                  {!sceneFailed && <ShaderScene key={y.year} year={y.year} inks={shaderInks(y)} pointer={pointer} onFail={() => setSceneFailed(true)} />}
                </div>
                <div aria-hidden className="depth-mid absolute inset-0" style={{ opacity: sceneFailed ? 0.6 : 0.3 }}>
                  <YearArt year={y.year} theme={y.theme} />
                </div>
                <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(ellipse 75% 65% at 50% 55%, ${y.theme.bg}b3 0%, ${y.theme.bg}59 55%, transparent 85%)` }} />
                <Texture s={s} />
                <div className="relative">
                  <p className="m-0 font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: y.theme.accent }}>
                    {series} {y.year} · {y.theme.vibe}
                  </p>
                  <h2 id="lineup-title" className={`depth-near m-0 mt-4 text-[clamp(2.2rem,7vw,4.6rem)] font-normal leading-[1.05] ${LIGHT.has(y.year) ? 'lift-light' : 'lift'}`}>
                    <Lettering text={y.theme.name} s={s} />
                  </h2>

                  <div className="mt-8">
                    <PosterLineup y={y} s={s} picked={picked} onPick={pick} />
                  </div>

                  <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.2em] opacity-55">
                    ● seen live · ✦ new that year
                  </p>
                </div>
              </div>

              <div id="lineup-card" aria-live="polite" className="relative border-t px-5 py-6 text-left sm:px-10" style={{ borderColor: `${y.theme.ink}25`, background: `color-mix(in srgb, ${y.theme.ink} 7%, ${y.theme.bg})` }}>
                {card ? (
                  <ArtistCard a={card} year={y.year} links={artistLinks[card.spotify]} onYears={billed.get(card.spotify) ?? [y.year]} onJump={(yr) => show(yr, card.spotify)} />
                ) : (
                  <div className="grid gap-6 sm:grid-cols-[1.3fr_1fr]">
                    <div>
                      {y.stats.wrappedTop && (
                        <p className="m-0 mt-3 text-[13px] leading-6 opacity-85">
                          ♫ <span style={{ color: y.theme.accent }}>{y.stats.wrappedTop.title}</span> · {y.stats.wrappedTop.artist}
                        </p>
                      )}
                      {y.prep.map((p) => (
                        <p key={p.playlistId} className="m-0 mt-2 text-[13px] leading-6 opacity-85">
                          <a href={spotifyPlaylist(p.playlistId)} target="_blank" rel="noreferrer" className="underline decoration-dotted underline-offset-4">
                            {p.playlistName} ↗
                          </a>{' '}
                          <span className="opacity-50">→</span>{' '}
                          <a href={`/concerts#${p.concertId}`} className="underline decoration-dotted underline-offset-4" style={{ color: y.theme.accent }}>
                            {p.concertTitle}
                          </a>
                        </p>
                      ))}
                      {y.crates.length > 0 && (
                        <div className="mt-5">
                          <p className="m-0 font-mono text-[9px] uppercase tracking-[0.18em] opacity-50">playlists I started in {y.year}</p>
                          <ul className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
                            {y.crates.map((c) => (
                              <li key={c.id}>
                                <a
                                  href={spotifyPlaylist(c.id)}
                                  target="_blank"
                                  rel="noreferrer"
                                  title={c.top.length ? `Mostly ${c.top.join(', ')}` : undefined}
                                  className="inline-flex items-baseline gap-2 px-2.5 py-1 text-[12px] transition hover:brightness-125"
                                  style={{ boxShadow: `inset 0 0 0 1px ${y.theme.accent}66` }}
                                >
                                  <span>{c.name}</span>
                                  <span className="font-mono text-[9px] opacity-55">{c.tracks.toLocaleString('en-US')}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <div>
                      <dl className="m-0 grid grid-cols-3 gap-3">
                        {(
                          [
                            [y.stats.adds.toLocaleString('en-US'), 'songs saved'],
                            [String(y.stats.shows), y.stats.shows === 1 ? 'show' : 'shows'],
                            [String(y.stats.newArtists), 'new favorites'],
                          ] as const
                        ).map(([v, l]) => (
                          <div key={l} className="flex flex-col-reverse">
                            <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] opacity-50">{l}</dt>
                            <dd className="m-0 text-2xl font-extralight">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {yp && (
                          <button
                            type="button"
                            onClick={() => setYearPlayer((v) => (v === 'year' ? null : 'year'))}
                            aria-pressed={yearPlayer === 'year'}
                            className="border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] hover:brightness-125"
                            style={{ borderColor: `${y.theme.accent}99`, color: y.theme.accent }}
                          >
                            ▶ Play the year
                          </button>
                        )}
                        {y.mix && (
                          <button
                            type="button"
                            onClick={() => setYearPlayer((v) => (v === 'mix' ? null : 'mix'))}
                            aria-pressed={yearPlayer === 'mix'}
                            className="border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] hover:brightness-125"
                            style={{ borderColor: `${y.theme.accent}99`, color: y.theme.accent }}
                          >
                            ✦ {y.theme.name} mix
                          </button>
                        )}
                        <button type="button" onClick={share} className="border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] hover:brightness-125" style={{ borderColor: `${y.theme.ink}40` }}>
                          {copied ? 'Link copied' : 'Share this flyer'}
                        </button>
                      </div>
                      {yearPlayer && (yearPlayer === 'mix' ? y.mix : yp) && (
                        <iframe
                          key={yearPlayer}
                          title={`Spotify: ${yearPlayer === 'mix' ? y.mix!.name : yp!.label}`}
                          src={`https://open.spotify.com/embed/playlist/${yearPlayer === 'mix' ? y.mix!.id : yp!.id}?utm_source=generator&theme=0`}
                          width="100%"
                          height="352"
                          loading="lazy"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          className="mt-3 block w-full rounded-xl border-0"
                        />
                      )}
                      {y.mix && (
                        <a href={spotifyPlaylist(y.mix.id)} target="_blank" rel="noreferrer" className="mt-2 block font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: y.theme.accent }}>
                          {y.mix.name} ↗
                        </a>
                      )}
                      {yp && (
                        <a href={spotifyPlaylist(yp.id)} target="_blank" rel="noreferrer" className="mt-1 block font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: y.theme.accent }}>
                          {yp.label} on Spotify ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
