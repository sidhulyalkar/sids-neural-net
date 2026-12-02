'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { artistIndex, artistKey, artistsInSet, concertYear, dateLabel, setsOf, type Concert, type SetEntry } from '@/src/data/concerts';

export type TripLink = { href: string; label: string };

const CONFIDENCE: Record<Concert['confidence'], string> = {
  confirmed: 'Date from my ticket or the published lineup, matched to videos in my library that night',
  ticket: 'Date from my ticket',
  published: 'Date from the published lineup',
  approx: 'Date not pinned yet; placed by when it happened among dated shows',
};

function SetChip({ set, active, onPick }: { set: SetEntry; active: string | null; onPick: (key: string) => void }) {
  const names = artistsInSet(set);
  const hit = active !== null && names.some((n) => artistKey(n) === active);
  return (
    <li>
      <button
        type="button"
        onClick={() => onPick(artistKey(names[0]))}
        title={set.note ?? (set.members ? set.members.join(' b2b ') : undefined)}
        className={`border px-2 py-0.5 text-left text-[12px] leading-5 transition ${
          hit ? 'border-cyan/60 bg-cyan/10 text-white' : 'border-white/10 text-white/70 hover:border-cyan/30 hover:text-white'
        }`}
      >
        {set.name}
        {set.note ? <span className="ml-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">{set.note}</span> : null}
      </button>
    </li>
  );
}

export function ConcertExplorer({ concerts, trips }: { concerts: Concert[]; trips: Record<string, TripLink> }) {
  const [query, setQuery] = useState('');
  const [artist, setArtist] = useState<string | null>(null);
  const artists = useMemo(() => artistIndex(concerts), [concerts]);
  const picked = artists.find((a) => a.key === artist) ?? null;

  const q = query.trim().toLowerCase();
  const shown = concerts.filter((c) => {
    if (picked && !picked.shows.includes(c)) return false;
    if (!q) return true;
    const hay = [c.title, c.venue, c.city, ...setsOf(c).map((x) => x.name)].join(' ').toLowerCase();
    return hay.includes(q);
  });

  const years = [...new Set(shown.map(concertYear))];
  const pick = (key: string) => setArtist((cur) => (cur === key ? null : key));

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="flex flex-wrap items-center gap-3 border-b border-white/8 pb-4">
          <label className="flex-1">
            <span className="sr-only">Search shows, artists and venues</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search an artist, venue or city"
              className="w-full border border-white/10 bg-transparent px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-cyan/40 focus:outline-none"
            />
          </label>
          {picked ? (
            <button
              type="button"
              onClick={() => setArtist(null)}
              className="border border-cyan/40 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan"
            >
              {picked.name} · clear
            </button>
          ) : null}
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35" aria-live="polite">
            {shown.length} {shown.length === 1 ? 'show' : 'shows'}
          </p>
        </div>

        {years.map((y) => (
          <section key={y} aria-labelledby={`year-${y}`} className="mt-10">
            <h3 id={`year-${y}`} className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan/70">
              {y}
            </h3>
            <ol className="m-0 mt-3 list-none p-0">
              {shown
                .filter((c) => concertYear(c) === y)
                .map((c) => {
                  const trip = c.trip ? trips[c.trip] : c.dayTrip ? trips[c.dayTrip] : undefined;
                  return (
                    <li key={c.id} id={c.id} className="scroll-mt-24 border-t border-white/8 py-5">
                      <div className="grid gap-3 sm:grid-cols-[9.5rem_1fr]">
                        <p className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                          <span
                            aria-hidden
                            title={CONFIDENCE[c.confidence]}
                            className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle ${
                              c.confidence === 'approx' ? 'border border-white/40' : c.confidence === 'confirmed' ? 'bg-cyan' : 'bg-white/60'
                            }`}
                          />
                          {dateLabel(c)}
                          <span className="sr-only"> ({CONFIDENCE[c.confidence]})</span>
                        </p>
                        <div>
                          <h4 className="m-0 text-lg font-light tracking-tight text-white">
                            {c.title}
                            {c.kind === 'festival' ? (
                              <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.16em] text-amber/70">festival</span>
                            ) : null}
                            {c.review ? (
                              <span
                                title="Found in my ticket emails; not on my own list yet"
                                className="ml-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35"
                              >
                                from tickets
                              </span>
                            ) : null}
                          </h4>
                          <p className="m-0 mt-0.5 text-[13px] text-white/45">
                            {[c.venue, c.city].filter(Boolean).join(' · ') || 'Venue to confirm'}
                            {c.videos ? <span className="text-white/30"> · {c.videos} videos {c.to && c.to !== c.date ? 'those nights' : 'that night'}</span> : null}
                          </p>
                          {c.days ? (
                            <div className="mt-3 space-y-2">
                              {c.days.map((d) => (
                                <div key={d.label} className="grid gap-2 sm:grid-cols-[5.5rem_1fr]">
                                  <p className="m-0 pt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">{d.label}</p>
                                  <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                                    {d.sets.map((x) => (
                                      <SetChip key={x.name} set={x} active={artist} onPick={pick} />
                                    ))}
                                  </ul>
                                </div>
                              ))}
                            </div>
                          ) : null}
                          {c.sets.length ? (
                            <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0">
                              {c.sets.map((x) => (
                                <SetChip key={x.name} set={x} active={artist} onPick={pick} />
                              ))}
                            </ul>
                          ) : null}
                          {c.note ? <p className="m-0 mt-2 text-[13px] leading-6 text-white/45">{c.note}</p> : null}
                          {trip ? (
                            <Link href={trip.href} className="mt-2 inline-block font-mono text-[10px] uppercase tracking-[0.16em] text-cyan/70 hover:text-cyan">
                              {trip.label} →
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
        {shown.length === 0 ? <p className="mt-10 text-sm text-white/45">No shows match that search.</p> : null}
      </div>

      <aside aria-labelledby="artists-heading" className="lg:col-span-4">
        <div className="lg:sticky lg:top-24">
          <h3 id="artists-heading" className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan/70">
            Every artist · {artists.length}
          </h3>
          <p className="mt-2 text-[13px] leading-6 text-white/45">Pick one to see every show I caught them at.</p>
          <ul className="m-0 mt-4 max-h-[70vh] list-none space-y-0.5 overflow-y-auto p-0 pr-2">
            {artists.map((a) => (
              <li key={a.key}>
                <button
                  type="button"
                  onClick={() => pick(a.key)}
                  aria-pressed={artist === a.key}
                  className={`flex w-full items-baseline justify-between gap-3 px-2 py-1 text-left text-[13px] transition ${
                    artist === a.key ? 'bg-cyan/10 text-white' : 'text-white/65 hover:bg-white/[0.03] hover:text-white'
                  }`}
                >
                  <span>{a.name}</span>
                  <span className="font-mono text-[10px] text-white/35">{a.shows.length > 1 ? `${a.shows.length}×` : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
