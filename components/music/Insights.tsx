import { scSearch, scUrl, type Track } from '@/src/data/music';

type Pair = { artist: string; first: { id: string; title: string; venue?: string; year: string }; later: { id: string; title: string; year: string } };

/** Small facts from the data that make someone want to scroll on. */
export function Insights({
  pairs,
  notSeen,
  lostLands,
  recordings,
  crates,
}: {
  pairs: Pair[];
  notSeen: { name: string; likes: number; profile?: string }[];
  lostLands: number;
  recordings: { concertId: string; concert: string; track: Track; note?: string }[];
  crates: { tracks: number; count: number; full: number };
}) {
  const card = 'border border-white/10 bg-black/30 p-5';
  const eyebrow = 'm-0 font-mono text-[9px] uppercase tracking-[0.2em]';
  return (
    <section aria-labelledby="insights-title">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">liner notes</p>
      <h2 id="insights-title" className="m-0 mt-2 text-2xl font-light tracking-tight text-white">
        What the numbers say
      </h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article className={card}>
          <p className={`${eyebrow} text-amber/80`}>small room, big stage</p>
          <p className="mt-2 text-[14px] leading-6 text-white/75">Artists I caught in a club before I saw them on a festival bill.</p>
          <ul className="m-0 mt-3 list-none space-y-2 p-0 text-[13px]">
            {pairs.map((p) => (
              <li key={p.artist}>
                <span className="text-white">{p.artist}</span>
                <span className="text-white/40">
                  {' '}
                  · <a href={`#${p.first.id}`} className="hover:text-cyan">{p.first.venue}</a>, {p.first.year} →{' '}
                  <a href={`#${p.later.id}`} className="hover:text-cyan">{p.later.title}</a>, {p.later.year}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className={card}>
          <p className={`${eyebrow} text-amber/80`}>most played, never seen</p>
          <p className="mt-2 text-[14px] leading-6 text-white/75">Near the top of my likes, and still not on the poster.</p>
          <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-[13px]">
            {notSeen.map((m) => (
              <li key={m.name} className="flex justify-between gap-3">
                <a href={m.profile ? scUrl(m.profile) : scSearch(m.name)} target="_blank" rel="noreferrer" className="text-white hover:text-cyan">
                  {m.name} ↗
                </a>
                <span className="font-mono text-[10px] text-white/40">{m.likes} likes</span>
              </li>
            ))}
          </ul>
        </article>

        <article className={card}>
          <p className={`${eyebrow} text-amber/80`}>the festival in my headphones</p>
          <p className="m-0 mt-3 text-4xl font-extralight text-white">
            {lostLands} <span className="text-white/30">/</span> 0
          </p>
          <p className="mt-2 text-[14px] leading-6 text-white/60">
            Lost Lands sets and mixes in my likes, against times I have been to Lost Lands.
          </p>
        </article>

        <article className={`${card} md:col-span-2`}>
          <p className={`${eyebrow} text-amber/80`}>heard it twice</p>
          <p className="mt-2 text-[14px] leading-6 text-white/75">Recordings in my likes from nights I was in the crowd.</p>
          <ul className="m-0 mt-3 list-none space-y-2 p-0 text-[13px]">
            {recordings.map((r) => (
              <li key={r.track.path}>
                <a href={scUrl(r.track.path)} target="_blank" rel="noreferrer" className="text-white hover:text-cyan">
                  {r.track.title} ↗
                </a>
                <span className="text-white/40">
                  {' '}
                  · <a href={`#${r.concertId}`} className="hover:text-cyan">{r.concert}</a>
                  {r.note ? `, ${r.note}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className={card}>
          <p className={`${eyebrow} text-amber/80`}>crates</p>
          <p className="m-0 mt-3 text-4xl font-extralight text-white">{crates.tracks.toLocaleString('en-US')}</p>
          <p className="mt-2 text-[14px] leading-6 text-white/60">
            Tracks sorted into {crates.count} crates by sound. {crates.full} of them are at 499 tracks.
          </p>
        </article>
      </div>
    </section>
  );
}
