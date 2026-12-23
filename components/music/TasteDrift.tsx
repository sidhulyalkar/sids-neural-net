import type { TasteYear } from '@/src/data/music';

/** Likes per year split by sound, with shows per year and the three places lived underneath. */
export function TasteDrift({
  years,
  showsByYear,
  chapters,
  summary,
}: {
  years: TasteYear[];
  showsByYear: Record<number, number>;
  chapters: { label: string; from: number; to: number }[];
  summary: { melodicThen: number; melodicNow: number; dubstepThen: number; dubstepNow: number; setsShare: number };
}) {
  const W = 720;
  const H = 230;
  const pad = 28;
  const bw = (W - pad * 2) / years.length;
  const max = Math.max(...years.map((y) => y.likes));
  const maxShows = Math.max(...Object.values(showsByYear), 1);
  const barH = (n: number) => (n / max) * (H - 90);
  const base = H - 60;
  const x0 = years[0].year;

  return (
    <section aria-labelledby="drift-title" className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">the drift</p>
        <h2 id="drift-title" className="m-0 mt-2 text-2xl font-light tracking-tight text-white">
          From melodic to wub
        </h2>
        <p className="mt-3 text-sm leading-7 text-text-secondary">
          In 2016, {summary.melodicThen}% of what I liked was melodic: Illenium remixes, Said the Sky, San Holo mashups. This year it is{' '}
          {summary.melodicNow}%, and {summary.dubstepNow}% is tagged dubstep. {summary.setsShare}% of my likes are whole mixes and live sets, not
          single tracks.
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">melodic, 2016 → now</dt>
            <dd className="m-0 text-2xl font-extralight text-amber">
              {summary.melodicThen}% → {summary.melodicNow}%
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">dubstep, 2016 → now</dt>
            <dd className="m-0 text-2xl font-extralight text-cyan">
              {summary.dubstepThen}% → {summary.dubstepNow}%
            </dd>
          </div>
        </dl>
      </div>
      <figure className="m-0 lg:col-span-8">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-labelledby="drift-desc">
          <desc id="drift-desc">
            SoundCloud likes per year from {years[0].year} to {years.at(-1)!.year}, split into melodic, dubstep and other, with the number of shows each
            year.
          </desc>
          {years.map((y, i) => {
            const x = pad + i * bw + bw * 0.2;
            const w = bw * 0.6;
            const dub = barH(y.dubstep);
            const mel = barH(y.melodic);
            const rest = barH(y.likes - y.dubstep - y.melodic);
            const shows = showsByYear[y.year] ?? 0;
            return (
              <g key={y.year}>
                <title>
                  {`${y.year}: ${y.likes} likes (${y.dubstep} dubstep, ${y.melodic} melodic), ${shows} shows`}
                </title>
                <rect x={x} y={base - mel} width={w} height={mel} fill="rgba(247,198,107,0.8)" />
                <rect x={x} y={base - mel - rest} width={w} height={rest} fill="rgba(255,255,255,0.14)" />
                <rect x={x} y={base - mel - rest - dub} width={w} height={dub} fill="rgba(102,227,255,0.85)" />
                <text x={x + w / 2} y={base - mel - rest - dub - 5} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.45)" fontFamily="monospace">
                  {y.likes}
                </text>
                <text x={x + w / 2} y={base + 13} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.4)" fontFamily="monospace">
                  ’{String(y.year).slice(2)}
                </text>
                {shows ? <circle cx={x + w / 2} cy={base + 26} r={2 + (shows / maxShows) * 6} fill="rgba(247,198,107,0.35)" stroke="rgba(247,198,107,0.8)" /> : null}
              </g>
            );
          })}
          {chapters.map((c) => {
            const a = pad + (c.from - x0) * bw + 2;
            const b = pad + (c.to - x0 + 1) * bw - 2;
            return (
              <g key={c.label}>
                <line x1={a} x2={b} y1={H - 14} y2={H - 14} stroke="rgba(255,255,255,0.25)" />
                <text x={a} y={H - 2} fontSize="9" fill="rgba(255,255,255,0.45)" fontFamily="monospace">
                  {c.label}
                </text>
              </g>
            );
          })}
        </svg>
        <figcaption className="mt-2 flex flex-wrap gap-4 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
          <span><span className="mr-1 inline-block h-2 w-2 bg-cyan/85 align-middle" />dubstep</span>
          <span><span className="mr-1 inline-block h-2 w-2 bg-amber/80 align-middle" />melodic</span>
          <span><span className="mr-1 inline-block h-2 w-2 bg-white/15 align-middle" />everything else</span>
          <span><span className="mr-1 inline-block h-2 w-2 rounded-full border border-amber/80 align-middle" />shows that year</span>
        </figcaption>
      </figure>
    </section>
  );
}
