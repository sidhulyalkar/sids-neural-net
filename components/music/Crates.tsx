'use client';

import { useState } from 'react';
import { scUrl, type Crate } from '@/src/data/music';
import { SoundCloudPlayer } from './SoundCloudPlayer';

/** Sid's playlists as record crates: what each one sounds like, who fills it, and three tracks to start with. */
export function Crates({ crates }: { crates: Crate[] }) {
  const [playing, setPlaying] = useState<string | null>(null);
  return (
    <section aria-labelledby="crates-title">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">crates</p>
      <h2 id="crates-title" className="m-0 mt-2 text-2xl font-light tracking-tight text-white">
        How I file what I find
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
        Every track I keep goes into a crate by how it sounds. These are the real playlists, names and all.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {crates.map((c) => (
          <article key={c.id} className="border border-white/10 bg-black/30 p-5">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="m-0 font-mono text-lg lowercase tracking-wide text-white">{c.name}</h3>
              <a href={scUrl(c.path)} target="_blank" rel="noreferrer" className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan/70 hover:text-cyan">
                {c.tracks} tracks ↗
              </a>
            </div>
            <p className="mt-2 text-[14px] leading-6 text-white/70">{c.note}</p>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
              {c.top.map(([name, n]) => (
                <li key={name} className="border border-white/10 px-2 py-0.5 text-[11px] text-white/60">
                  {name} <span className="text-white/30">{n}</span>
                </li>
              ))}
            </ul>
            <ol className="m-0 mt-4 list-none space-y-1.5 p-0 text-[13px]">
              {c.picks.map((p) => (
                <li key={p.path}>
                  <button
                    type="button"
                    onClick={() => setPlaying((cur) => (cur === p.path ? null : p.path))}
                    aria-pressed={playing === p.path}
                    className="text-left text-white/80 hover:text-cyan"
                  >
                    <span aria-hidden className="mr-2 text-cyan/70">{playing === p.path ? '■' : '▶'}</span>
                    {p.title} <span className="text-white/35">· {p.by}</span>
                  </button>
                  {playing === p.path ? <SoundCloudPlayer path={p.path} title={p.title} /> : null}
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </section>
  );
}
