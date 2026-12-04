'use client';

import type { CSSProperties, KeyboardEvent, ReactNode } from 'react';
import type { Tier } from '@/src/data/lineups';
import type { GalleryArtist, GalleryYear } from './LineupGallery';
import { fontStyle, type PosterStyle } from './posterStyles';

type Pick = (spotify: string) => void;
type Props = { y: GalleryYear; s: PosterStyle; picked: string | null; onPick: Pick };

const all = (y: GalleryYear) => y.tiers.flatMap((t) => t.artists);
const tier = (y: GalleryYear, t: Tier) => y.tiers.find((x) => x.tier === t)?.artists ?? [];

/** The lettering for a festival name or headliner, with its effect. `data-text` feeds the riso overprint. */
export function Lettering({ text, s, className = '', style }: { text: string; s: PosterStyle; className?: string; style?: CSSProperties }) {
  return (
    <span data-text={text} className={`fx-${s.hero.effect} ${className}`} style={{ ...fontStyle(s.hero), ...style }}>
      {text}
    </span>
  );
}

function Marks({ a }: { a: GalleryArtist }) {
  return (
    <>
      {a.live.length > 0 && <span aria-label="seen live that year" className="ml-[0.18em] inline-block h-[0.32em] min-h-1 w-[0.32em] min-w-1 -translate-y-[0.5em] rounded-full align-middle" style={{ background: 'var(--acc)' }} />}
      {a.isNew && (
        <sup aria-label="new to my library that year" className="ml-[0.1em] text-[0.45em]" style={{ color: 'var(--acc)' }}>
          ✦
        </sup>
      )}
    </>
  );
}

/** One clickable name on a flyer. */
function Name({ a, picked, onPick, className = '', style, children }: { a: GalleryArtist; picked: string | null; onPick: Pick; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const on = picked === a.spotify;
  return (
    <button
      type="button"
      onClick={() => onPick(a.spotify)}
      aria-pressed={on}
      aria-controls="lineup-card"
      className={`relative text-left transition-[color,opacity] hover:opacity-100 focus-visible:underline focus-visible:outline-none ${className}`}
      style={{ ...style, ...(on ? { color: 'var(--acc)', opacity: 1, textDecoration: 'underline', textDecorationThickness: '0.06em', textUnderlineOffset: '0.18em' } : {}) }}
    >
      {children ?? a.name}
      <Marks a={a} />
    </button>
  );
}

/** A clickable name drawn in SVG (spiral, ring). */
function SvgName({ a, picked, onPick, children, ...rest }: { a: GalleryArtist; picked: string | null; onPick: Pick; children: ReactNode } & React.SVGProps<SVGTextElement>) {
  const on = picked === a.spotify;
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick(a.spotify);
    }
  };
  return (
    <text
      role="button"
      tabIndex={0}
      aria-pressed={on}
      aria-label={`${a.name}${a.live.length ? ', seen live that year' : ''}${a.isNew ? ', new that year' : ''}`}
      onClick={() => onPick(a.spotify)}
      onKeyDown={key}
      className="svg-name cursor-pointer outline-none"
      style={{ fill: on ? 'var(--acc)' : undefined }}
      {...rest}
    >
      {children}
    </text>
  );
}

const SIZE: Record<Tier, string> = {
  headline: 'text-[clamp(1.6rem,5.2vw,3.5rem)] leading-[0.98]',
  second: 'text-[clamp(1.05rem,2.7vw,1.8rem)] leading-tight',
  third: 'text-[clamp(0.85rem,1.75vw,1.12rem)] leading-snug',
  under: 'text-[11.5px] leading-6 sm:text-[12.5px]',
};
const ALPHA: Record<Tier, number> = { headline: 1, second: 0.92, third: 0.78, under: 0.62 };

function Centered({ y, s, picked, onPick, heroTiers = ['headline'], gap = 'gap-x-5 gap-y-1', sep }: Props & { heroTiers?: Tier[]; gap?: string; sep?: string }) {
  return (
    <div className="space-y-4">
      {y.tiers.map((t) => (
        <ul key={t.tier} className={`m-0 flex list-none flex-wrap items-baseline justify-center p-0 ${gap} ${SIZE[t.tier]}`} style={fontStyle(heroTiers.includes(t.tier) ? s.hero : s.body)}>
          {t.artists.map((a, i) => (
            <li key={a.key} className="flex items-baseline">
              {sep && i > 0 && (
                <span aria-hidden className="mr-[0.5em] opacity-40">
                  {sep}
                </span>
              )}
              <Name a={a} picked={picked} onPick={onPick} style={{ opacity: ALPHA[t.tier] }} className={heroTiers.includes(t.tier) ? `fx-${s.hero.effect}` : ''} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/* ---------------- the layouts ---------------- */

function JCard({ y, s, picked, onPick }: Props) {
  const aSide = [...tier(y, 'headline'), ...tier(y, 'second')];
  const bSide = [...tier(y, 'third'), ...tier(y, 'under')];
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-[2.2rem_1fr] border-2 text-left sm:grid-cols-[2.6rem_1fr_1fr]" style={{ borderColor: 'var(--ink)' }}>
      <div className="row-span-2 flex items-center justify-center border-r-2 py-3 sm:row-span-1" style={{ borderColor: 'var(--ink)', writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
        <span className="text-[13px] tracking-[0.2em]" style={fontStyle(s.body)}>
          {y.theme.name} · C-90 · {y.year}
        </span>
      </div>
      <div className="p-4 sm:border-r-2" style={{ borderColor: 'var(--ink)' }}>
        <p className="m-0 mb-2 text-[11px] tracking-[0.25em] opacity-60" style={fontStyle(s.body)}>
          SIDE A
        </p>
        <ol className="m-0 list-none space-y-1 p-0">
          {aSide.map((a, i) => (
            <li key={a.key} className="flex items-baseline gap-2">
              <span className="w-7 shrink-0 text-[11px] opacity-50" style={fontStyle(s.body)}>
                A{i + 1}
              </span>
              <Name a={a} picked={picked} onPick={onPick} className={i < 3 ? 'text-[clamp(1.3rem,3.4vw,2rem)] leading-tight' : 'text-[clamp(1rem,2.2vw,1.3rem)] leading-tight'} style={fontStyle(i < 3 ? s.hero : { ...s.body, upper: false })} />
            </li>
          ))}
        </ol>
      </div>
      <div className="border-t-2 p-4 sm:border-t-0" style={{ borderColor: 'var(--ink)' }}>
        <p className="m-0 mb-2 text-[11px] tracking-[0.25em] opacity-60" style={fontStyle(s.body)}>
          SIDE B
        </p>
        <ol className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-0.5 p-0 text-[12px]">
          {bSide.map((a, i) => (
            <li key={a.key} className="flex items-baseline gap-1.5">
              <span className="w-6 shrink-0 text-[10px] opacity-50" style={fontStyle(s.body)}>
                B{i + 1}
              </span>
              <Name a={a} picked={picked} onPick={onPick} style={{ ...fontStyle({ ...s.body, upper: false }), opacity: 0.85 }} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Outrun(p: Props) {
  const chrome: CSSProperties = {
    background: 'linear-gradient(180deg,#ffffff 0%,#cfe6ff 38%,#3a3f8f 50%,#ff9ad5 62%,#ffffff 100%)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    filter: 'drop-shadow(0 0 6px rgba(255,60,172,.45))',
  };
  return (
    <div className="space-y-4">
      <ul className={`m-0 flex list-none flex-wrap justify-center gap-x-6 gap-y-1 p-0 ${SIZE.headline}`} style={{ ...fontStyle(p.s.body), fontWeight: 900, fontStyle: 'italic' }}>
        {tier(p.y, 'headline').map((a) => (
          <li key={a.key}>
            <Name a={a} picked={p.picked} onPick={p.onPick} style={p.picked === a.spotify ? undefined : chrome} />
          </li>
        ))}
      </ul>
      <Centered {...p} y={{ ...p.y, tiers: p.y.tiers.slice(1) }} heroTiers={['second']} sep="✕" />
    </div>
  );
}

function Graded(p: Props) {
  return <Centered {...p} heroTiers={[]} gap="gap-x-3 gap-y-1" sep="·" />;
}

function Marquee(p: Props) {
  return (
    <div className="marquee-bulbs mx-auto max-w-3xl p-[14px]">
      <div className="px-4 py-6 sm:px-8" style={{ background: 'var(--bg)' }}>
        <Centered {...p} heroTiers={[]} sep="★" />
      </div>
    </div>
  );
}

/** Butik-style spiral: every name on one curve, headliners on the outside, the newest finds curling in. */
function Spiral({ y, s, picked, onPick }: Props) {
  const C = 320;
  const turns = 3.4;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 900; i++) {
    const t = i / 900;
    const th = -Math.PI / 2 + t * turns * Math.PI * 2;
    const r = 292 - 250 * t;
    pts.push([C + r * Math.cos(th), C + r * Math.sin(th)]);
  }
  const d = 'M' + pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L');
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const FS: Record<Tier, number> = { headline: 40, second: 26, third: 18, under: 13 };
  const names = y.tiers.flatMap((t) => t.artists.map((a) => ({ a, fs: FS[t.tier] })));
  const w = (name: string, size: number) => name.length * size * (0.48 + 0.24 * (name.replace(/[^A-Z]/g, '').length / Math.max(1, name.length))) + size * 1.3;
  const need = names.reduce((n, x) => n + w(x.a.name, x.fs), 12);
  const k = Math.min(1, (len - 20) / need);
  const placed = names.reduce<{ a: GalleryArtist; fs: number; size: number; off: number }[]>((acc, x) => {
    const prev = acc.at(-1);
    const off = prev ? prev.off + w(prev.a.name, prev.size) : 12;
    return [...acc, { ...x, size: x.fs * k, off }];
  }, []);
  return (
    <svg viewBox="0 0 640 640" className="mx-auto block w-full max-w-[38rem]" role="group" aria-label={`${y.year} lineup as a spiral`}>
      <path id={`spiral-${y.year}`} d={d} fill="none" stroke="var(--acc)" strokeOpacity={0.18} strokeWidth={1} />
      {placed.map(({ a, fs, size, off }) => {
        return (
          <SvgName key={a.key} a={a} picked={picked} onPick={onPick} fontSize={size} fill="var(--ink)" style={{ ...fontStyle(fs >= 26 ? s.hero : s.body) } as CSSProperties}>
            <textPath href={`#spiral-${y.year}`} startOffset={off}>
              {a.name}
              {a.live.length ? ' •' : ''}
              {a.isNew ? ' ✦' : ''}
            </textPath>
          </SvgName>
        );
      })}
      <circle cx={C} cy={C} r={30} fill="var(--acc)" opacity={0.25} />
      <text x={C} y={C + 6} textAnchor="middle" fontSize={16} fill="var(--acc)" style={fontStyle(s.hero) as CSSProperties}>
        {y.year}
      </text>
    </svg>
  );
}

/** III Points-style ring: headliners in the middle, the next line around the rim, the rest below. */
function Ring({ y, s, picked, onPick }: Props) {
  const heads = tier(y, 'headline');
  const rim = tier(y, 'second');
  const inner = tier(y, 'third');
  const C = 320;
  const top = (r: number) => `M ${C - r},${C} A ${r},${r} 0 0,1 ${C + r},${C}`;
  const bottom = (r: number) => `M ${C - r},${C} A ${r},${r} 0 0,0 ${C + r},${C}`;
  /** Names around a circle, split over the top and bottom arcs so every name reads upright. */
  const around = (list: GalleryArtist[], r: number, fs: number, id: string, opacity = 1) => {
    const half = Math.ceil(list.length / 2);
    return [list.slice(0, half), list.slice(half)].flatMap((part, side) =>
      part.map((a, i) => (
        <SvgName key={a.key} a={a} picked={picked} onPick={onPick} fontSize={fs} fill="var(--ink)" fillOpacity={opacity} textAnchor="middle" dy={side ? fs * 0.8 : 0} style={fontStyle(s.body) as CSSProperties}>
          <textPath href={`#${id}-${side ? 'b' : 't'}-${y.year}`} startOffset={`${((i + 0.5) / part.length) * 80 + 10}%`}>
            {a.name}
            {a.live.length ? ' •' : ''}
          </textPath>
        </SvgName>
      )),
    );
  };
  return (
    <div>
      <svg viewBox="0 0 640 640" className="mx-auto block w-full max-w-[36rem]" role="group" aria-label={`${y.year} lineup in a ring`}>
        <path id={`ring-o-t-${y.year}`} d={top(262)} fill="none" />
        <path id={`ring-o-b-${y.year}`} d={bottom(262)} fill="none" />
        <path id={`ring-i-t-${y.year}`} d={top(204)} fill="none" />
        <path id={`ring-i-b-${y.year}`} d={bottom(204)} fill="none" />
        <circle cx={C} cy={C} r={296} fill="none" stroke="var(--i2)" strokeWidth={3} strokeDasharray="2 14" strokeLinecap="round" />
        <circle cx={C} cy={C} r={234} fill="none" stroke="var(--acc)" strokeOpacity={0.5} strokeWidth={1.5} />
        {around(rim, 262, 30, 'ring-o')}
        {around(inner, 204, 17, 'ring-i', 0.8)}
        {heads.map((a, i) => (
          <SvgName key={a.key} a={a} picked={picked} onPick={onPick} x={C} y={C - 50 + i * 58} fontSize={a.name.length > 11 ? 38 : 50} textAnchor="middle" className="svg-name fx-carnival cursor-pointer outline-none" fill="#fff" style={{ ...(fontStyle(s.hero) as CSSProperties), filter: 'drop-shadow(0 0 6px var(--i2))' }}>
            {a.name}
            {a.live.length ? ' •' : ''}
          </SvgName>
        ))}
      </svg>
      <Centered y={{ ...y, tiers: y.tiers.filter((t) => t.tier === 'under') }} s={s} picked={picked} onPick={onPick} heroTiers={[]} sep="·" />
    </div>
  );
}

function Stream({ y, s, picked, onPick }: Props) {
  const heads = tier(y, 'headline');
  const next = tier(y, 'second');
  const chat = [...tier(y, 'third'), ...tier(y, 'under')];
  const hue = (i: number) => ['var(--i1)', 'var(--i3)', 'var(--acc)', '#ffd84d', '#ff8ad8'][i % 5];
  return (
    <div className="mx-auto grid max-w-4xl gap-3 text-left sm:grid-cols-[1.6fr_1fr]" style={fontStyle(s.body)}>
      <div>
        <div className="relative flex aspect-video flex-col justify-center border px-4" style={{ borderColor: 'color-mix(in srgb, var(--ink) 25%, transparent)', background: '#000' }}>
          <span className="absolute left-3 top-3 flex items-center gap-2 text-[15px]">
            <span className="live-dot inline-block h-2.5 w-2.5 rounded-full" />
            LIVE · 1 watching
          </span>
          <span className="absolute right-3 top-3 text-[15px] opacity-60">REC ●</span>
          <ul className="m-0 list-none space-y-0 p-0 text-center">
            {heads.map((a) => (
              <li key={a.key}>
                <Name a={a} picked={picked} onPick={onPick} className="fx-glitch text-[clamp(1.8rem,5vw,3.2rem)] uppercase leading-none" />
              </li>
            ))}
          </ul>
          <div className="absolute inset-x-3 bottom-3">
            <div className="h-1 w-full" style={{ background: 'color-mix(in srgb, var(--ink) 20%, transparent)' }}>
              <div className="h-1 w-[62%]" style={{ background: '#ff3b3b' }} />
            </div>
            {y.stats.wrappedTop && (
              <p className="m-0 mt-1 truncate text-[14px] opacity-70">
                ▶ {y.stats.wrappedTop.title} — {y.stats.wrappedTop.artist}
              </p>
            )}
          </div>
        </div>
        <p className="m-0 mt-3 text-[14px] opacity-60">UP NEXT</p>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {next.map((a) => (
            <li key={a.key} className="border px-2 py-0.5 text-[18px]" style={{ borderColor: 'color-mix(in srgb, var(--ink) 25%, transparent)' }}>
              <Name a={a} picked={picked} onPick={onPick} />
            </li>
          ))}
        </ul>
      </div>
      <div className="border p-3" style={{ borderColor: 'color-mix(in srgb, var(--ink) 25%, transparent)', background: 'color-mix(in srgb, var(--bg) 70%, #000)' }}>
        <p className="m-0 mb-2 text-[14px] opacity-60">STREAM CHAT</p>
        <ul className="m-0 max-h-[22rem] list-none space-y-1 overflow-y-auto p-0 text-[16px] leading-tight">
          {chat.map((a, i) => (
            <li key={a.key}>
              <Name a={a} picked={picked} onPick={onPick} style={{ color: picked === a.spotify ? undefined : hue(i) }} />
              <span className="opacity-70">: {a.trackTitle ? `now playing ${a.trackTitle}` : i % 3 === 0 ? 'joined the stream' : i % 3 === 1 ? 'turn it up' : 'this one'}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Grid({ y, s, picked, onPick }: Props) {
  const heads = tier(y, 'headline');
  const rest = y.tiers.slice(1).flatMap((t) => t.artists);
  return (
    <div className="mx-auto max-w-4xl text-left" style={fontStyle(s.body)}>
      <div className="hazard h-4" />
      <div className="flex justify-between py-2 text-[11px] tracking-[0.2em] opacity-70">
        <span>SID {String(y.year).slice(2)} · {y.theme.vibe}</span>
        <span>{heads.length + rest.length} ACTS</span>
      </div>
      <ol className="m-0 grid list-none grid-cols-1 border-l border-t p-0 sm:grid-cols-3" style={{ borderColor: 'color-mix(in srgb, var(--ink) 30%, transparent)' }}>
        {heads.map((a, i) => (
          <li key={a.key} className="border-b border-r p-3 sm:col-span-3" style={{ borderColor: 'color-mix(in srgb, var(--ink) 30%, transparent)', background: 'var(--bg)' }}>
            <span className="mr-3 text-[11px] opacity-50">0{i + 1}</span>
            <Name a={a} picked={picked} onPick={onPick} className="text-[clamp(1.5rem,4.6vw,3rem)] leading-none" style={fontStyle(s.hero)} />
          </li>
        ))}
        {rest.map((a, i) => (
          <li key={a.key} className="border-b border-r px-3 py-2" style={{ borderColor: 'color-mix(in srgb, var(--ink) 30%, transparent)', background: 'var(--bg)' }}>
            <span className="mr-2 text-[10px] opacity-40">{String(i + 4).padStart(2, '0')}</span>
            <Name a={a} picked={picked} onPick={onPick} className={i < 6 ? 'text-[15px]' : 'text-[12px]'} style={{ opacity: i < 6 ? 1 : 0.75 }} />
          </li>
        ))}
      </ol>
      <div className="hazard mt-3 h-4" />
    </div>
  );
}

function Fillmore({ y, s, picked, onPick }: Props) {
  const line = (t: Tier, cls: string, color: string, melt: boolean) => (
    <p className={`m-0 ${cls}`} style={{ ...fontStyle(s.body), textAlign: 'justify', textAlignLast: 'center', color, filter: melt ? 'url(#poster-melt)' : undefined }}>
      {tier(y, t).map((a, i) => (
        <span key={a.key}>
          {i > 0 && ' '}
          <Name a={a} picked={picked} onPick={onPick} />
        </span>
      ))}
    </p>
  );
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {line('headline', 'text-[clamp(2rem,6.4vw,4.2rem)] leading-[0.92]', 'var(--acc)', true)}
      {line('second', 'text-[clamp(1.2rem,3.4vw,2.2rem)] leading-tight', 'var(--i2)', true)}
      {line('third', 'text-[clamp(0.95rem,2vw,1.3rem)] leading-snug', 'var(--ink)', false)}
      {line('under', 'text-[12.5px] leading-6', 'color-mix(in srgb, var(--ink) 75%, transparent)', false)}
    </div>
  );
}

function Blocks({ y, s, picked, onPick }: Props) {
  const big = [...tier(y, 'headline'), ...tier(y, 'second')];
  const small = [...tier(y, 'third'), ...tier(y, 'under')];
  return (
    <div className="mx-auto max-w-3xl">
      <ul className="m-0 flex list-none flex-wrap items-baseline justify-center gap-x-5 gap-y-0 p-0">
        {big.map((a, i) => (
          <li key={a.key}>
            <Name a={a} picked={picked} onPick={onPick} className={`fx-slime ${i < 3 ? 'text-[clamp(2rem,6vw,3.9rem)]' : 'text-[clamp(1.4rem,3.6vw,2.4rem)]'} leading-[1.05]`} style={fontStyle(s.hero)} />
          </li>
        ))}
      </ul>
      <div className="my-5 h-[3px] w-full" style={{ background: 'linear-gradient(90deg,transparent,var(--acc),transparent)' }} />
      <ul className="m-0 flex list-none flex-wrap justify-center gap-x-4 gap-y-1 p-0 text-[clamp(0.85rem,1.6vw,1.05rem)]" style={fontStyle(s.body)}>
        {small.map((a) => (
          <li key={a.key}>
            <Name a={a} picked={picked} onPick={onPick} style={{ opacity: 0.8 }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Groovy(p: Props) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="groovy-bands mx-auto mb-6 h-10 w-full rounded-t-full" aria-hidden />
      <Centered {...p} heroTiers={['headline']} gap="gap-x-7 gap-y-3" />
    </div>
  );
}

function Riso({ y, s, picked, onPick }: Props) {
  const COL: Record<Tier, string> = { headline: 'var(--i2)', second: 'var(--i1)', third: 'var(--i2)', under: 'var(--ink)' };
  return (
    <div className="space-y-4">
      {y.tiers.map((t) => (
        <ul key={t.tier} className={`m-0 flex list-none flex-wrap items-baseline justify-center gap-x-5 gap-y-2 p-0 ${SIZE[t.tier]}`} style={fontStyle(t.tier === 'headline' ? s.hero : s.body)}>
          {t.artists.map((a, i) => (
            <li key={a.key} style={{ transform: `rotate(${(i % 2 ? 1.6 : -2.2) * (t.tier === 'under' ? 0.4 : 1)}deg)` }}>
              {t.tier === 'headline' ? (
                <Name a={a} picked={picked} onPick={onPick}>
                  <span data-text={a.name} className="fx-riso">
                    {a.name}
                  </span>
                </Name>
              ) : (
                <Name a={a} picked={picked} onPick={onPick} style={{ color: COL[t.tier], mixBlendMode: 'multiply' }} />
              )}
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

/** Dekmantel-style: one alphabetical list, headliners picked out in colour, on a strict grid. */
function Swiss({ y, s, picked, onPick }: Props) {
  const heads = new Set(tier(y, 'headline').map((a) => a.spotify));
  const second = new Set(tier(y, 'second').map((a) => a.spotify));
  const az = [...all(y)].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-[3.2rem_1fr] gap-4 text-left sm:grid-cols-[5rem_1fr]">
      <div className="flex items-start justify-center" aria-hidden>
        <span className="text-[clamp(3rem,9vw,6rem)] leading-none" style={{ ...fontStyle(s.hero), writingMode: 'vertical-rl', transform: 'rotate(180deg)', color: 'var(--acc)' }}>
          {y.year}
        </span>
      </div>
      <div>
        <p className="m-0 mb-3 text-[11px] tracking-[0.2em] opacity-60" style={fontStyle(s.body)}>
          A–Z · {az.length} ACTS · HEADLINERS IN COLOUR
        </p>
        <ul className="m-0 list-none columns-2 gap-6 p-0 sm:columns-3" style={fontStyle(s.body)}>
          {az.map((a) => (
            <li key={a.key} className="break-inside-avoid border-t py-1" style={{ borderColor: 'color-mix(in srgb, var(--ink) 18%, transparent)' }}>
              <Name
                a={a}
                picked={picked}
                onPick={onPick}
                className={heads.has(a.spotify) ? 'text-[clamp(1.25rem,2.6vw,1.75rem)] leading-tight' : second.has(a.spotify) ? 'text-[16px]' : 'text-[14px]'}
                style={{ color: heads.has(a.spotify) ? 'var(--acc)' : 'var(--ink)', fontWeight: heads.has(a.spotify) ? 900 : 700 }}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function PosterLineup(p: Props) {
  switch (p.s.layout) {
    case 'jcard':
      return <JCard {...p} />;
    case 'outrun':
      return <Outrun {...p} />;
    case 'graded':
      return <Graded {...p} />;
    case 'marquee':
      return <Marquee {...p} />;
    case 'spiral':
      return <Spiral {...p} />;
    case 'ring':
      return <Ring {...p} />;
    case 'stream':
      return <Stream {...p} />;
    case 'grid':
      return <Grid {...p} />;
    case 'fillmore':
      return <Fillmore {...p} />;
    case 'blocks':
      return <Blocks {...p} />;
    case 'groovy':
      return <Groovy {...p} />;
    case 'riso':
      return <Riso {...p} />;
    case 'swiss':
      return <Swiss {...p} />;
  }
}

/** SVG filters the lettering effects reference (melt, drip). Rendered once per page. */
export function PosterDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <filter id="poster-melt" x="-5%" y="-20%" width="110%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="poster-drip" x="-5%" y="-10%" width="110%" height="150%">
        <feTurbulence type="turbulence" baseFrequency="0.06 0.004" numOctaves="1" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="A" yChannelSelector="R" />
      </filter>
    </svg>
  );
}
