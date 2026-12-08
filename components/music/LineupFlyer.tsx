'use client';

import { useMemo, useState } from 'react';
import { FlyerArt, type ArtShow, type ArtYear } from './FlyerArt';
import { SoundCloudPlayer } from './SoundCloudPlayer';

export type FlyerNight = { id: string; title: string; when: string; where: string };
export type FlyerArtist = {
  key: string;
  name: string;
  nights: FlyerNight[];
  soundcloud: string;
  spotify: string;
  verified: boolean;
  likes: number;
  track?: { path: string; title: string; by: string };
};
export type FlyerTier = { size: 'headline' | 'second' | 'third' | 'rest'; artists: FlyerArtist[] };

const SIZE: Record<FlyerTier['size'], string> = {
  headline: 'text-[clamp(2rem,6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.02em] text-white',
  second: 'text-[clamp(1.25rem,3.2vw,2.1rem)] font-medium leading-tight tracking-tight text-white/90',
  third: 'text-[clamp(0.95rem,1.8vw,1.2rem)] leading-snug text-white/75',
  rest: 'text-[11px] leading-6 text-white/50 sm:text-[12px]',
};

const GAP: Record<FlyerTier['size'], string> = {
  headline: 'gap-x-8 gap-y-1',
  second: 'gap-x-6 gap-y-1',
  third: 'gap-x-5 gap-y-1',
  rest: 'gap-x-4 gap-y-0',
};

export function LineupFlyer({
  tiers,
  years,
  shows,
  stats,
}: {
  tiers: FlyerTier[];
  years: ArtYear[];
  shows: ArtShow[];
  stats: { nights: number; venues: number; cities: number; likes: number; from: number; to: number };
}) {
  const all = useMemo(() => tiers.flatMap((t) => t.artists), [tiers]);
  const [hover, setHover] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const active = all.find((a) => a.key === (hover ?? picked)) ?? null;
  const card = all.find((a) => a.key === picked) ?? null;
  const lit = useMemo(() => new Set(active?.nights.map((n) => n.id) ?? []), [active]);

  const shuffle = () => {
    const withTrack = all.filter((a) => a.track);
    const a = withTrack[Math.floor(Math.random() * withTrack.length)];
    setPicked(a.key);
    setPlaying(a.key);
  };

  return (
    <section aria-labelledby="flyer-title">
      <div className="relative overflow-hidden border border-white/10 bg-[#05070c]">
        <div className="relative px-5 pb-6 pt-8 text-center sm:px-10 sm:pt-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan/70">sid hulyalkar presents</p>
          <h2 id="flyer-title" className="mt-3 text-[clamp(1.4rem,3.5vw,2.4rem)] font-extralight uppercase tracking-[0.18em] text-white">
            A decade of bass
          </h2>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            {stats.from} – {stats.to} · {stats.nights} nights · {stats.venues} venues · {stats.cities} cities
          </p>

          <div className="mt-8 space-y-4">
            {tiers.map((tier) => (
              <ul key={tier.size} className={`m-0 flex list-none flex-wrap items-baseline justify-center p-0 ${GAP[tier.size]} ${SIZE[tier.size]}`}>
                {tier.artists.map((a) => (
                  <li key={a.key}>
                    <button
                      type="button"
                      onMouseEnter={() => setHover(a.key)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(a.key)}
                      onBlur={() => setHover(null)}
                      onClick={() => setPicked((cur) => (cur === a.key ? null : a.key))}
                      aria-pressed={picked === a.key}
                      aria-controls="flyer-card"
                      className={`uppercase transition-colors ${
                        picked === a.key ? 'text-amber' : hover === a.key ? 'text-cyan' : 'hover:text-cyan'
                      } ${tier.size === 'rest' ? 'normal-case' : ''}`}
                    >
                      {a.name}
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>

        </div>
        <div className="pointer-events-none relative h-[260px] sm:h-[340px]">
          <FlyerArt years={years} shows={shows} lit={lit} />
        </div>
        <p className="relative m-0 px-5 pb-6 pt-2 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">
          Billed by times seen · presented by {stats.likes} soundcloud likes · lineup subject to my memory · no refunds
        </p>
      </div>

      <div id="flyer-card" aria-live="polite" className="border-x border-b border-white/10 bg-black/40 px-5 py-5 sm:px-8">
        {card ? (
          <div className="grid gap-5 sm:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber/80">
                seen {card.nights.length}× {card.likes ? `· ${card.likes} liked tracks` : ''}
              </p>
              <h3 className="m-0 mt-1 text-2xl font-light tracking-tight text-white">{card.name}</h3>
              <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-[13px]">
                {card.nights.map((n) => (
                  <li key={n.id}>
                    <a href={`#${n.id}`} className="text-white/75 hover:text-cyan">
                      {n.title}
                    </a>
                    <span className="text-white/35"> · {n.when}{n.where ? ` · ${n.where}` : ''}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                <a href={card.soundcloud} target="_blank" rel="noreferrer" className="text-cyan/80 hover:text-cyan">
                  {card.verified ? 'SoundCloud ↗' : 'Find on SoundCloud ↗'}
                </a>
                <a href={card.spotify} target="_blank" rel="noreferrer" className="text-cyan/80 hover:text-cyan">
                  Find on Spotify ↗
                </a>
              </p>
            </div>
            <div>
              {card.track ? (
                <>
                  <p className="m-0 font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">from my likes</p>
                  <p className="m-0 mt-1 text-[14px] text-white/80">
                    {card.track.title} <span className="text-white/35">· {card.track.by}</span>
                  </p>
                  {playing === card.key ? (
                    <SoundCloudPlayer path={card.track.path} title={card.track.title} />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlaying(card.key)}
                      className="mt-3 border border-cyan/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan hover:bg-cyan/10"
                    >
                      ▶ Play it here
                    </button>
                  )}
                </>
              ) : (
                <p className="m-0 text-[13px] leading-6 text-white/40">Nothing of theirs in my likes yet. The links go to a search on each service.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-[13px] text-white/45">
              Pick a name to see the nights, a track from my likes, and where to find them. The waves are my likes, one line a year; the peaks are the shows.
            </p>
            <button
              type="button"
              onClick={shuffle}
              className="border border-amber/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-amber hover:bg-amber/10"
            >
              ▶ Surprise me
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
