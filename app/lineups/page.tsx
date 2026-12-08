import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { LineupGallery, type GalleryYear, type Resident } from '@/components/lineups/LineupGallery';
import { lineups, SERIES } from '@/src/data/lineups';
import { scSearch } from '@/src/data/music';
import { spotifyLibrary } from '@/src/data/spotify';

export const metadata: Metadata = {
  title: 'Lineups',
  description: 'Auditory Cortex: a festival flyer for every year of my listening since 2014, billed from my Spotify Wrapped, the songs I saved and the shows I went to.',
  alternates: { canonical: '/lineups' },
  openGraph: {
    title: 'Lineups | Sids Neural Net',
    description: 'A festival flyer for every year of my listening.',
    url: '/lineups',
  },
};

function galleryData() {
  const all = lineups();
  const years: GalleryYear[] = all.map((l) => ({
    year: l.year,
    theme: l.theme,
    tiers: l.tiers.map((t) => ({
      tier: t.tier,
      artists: t.artists.map((a) => ({ ...a, soundcloudUrl: a.soundcloud ?? scSearch(a.name), verified: Boolean(a.soundcloud) })),
    })),
    stats: l.stats,
    wrappedPlaylist: l.wrappedPlaylist,
    mix: l.mix,
    prep: l.prep.map((p) => ({ playlistId: p.playlist.id, playlistName: p.playlist.name, tracks: p.playlist.tracks, concertId: p.concert.id, concertTitle: p.concert.title })),
    crates: l.crates.map((c) => ({ id: c.id, name: c.name, tracks: c.tracks, top: c.top.slice(0, 3) })),
    sources: l.sources,
  }));
  const seen = new Map<string, Resident>();
  for (const l of all) {
    for (const a of l.tiers.slice(0, 3).flatMap((t) => t.artists)) {
      const r = seen.get(a.spotify) ?? { name: a.name, spotify: a.spotify, years: [] };
      r.years.push(l.year);
      seen.set(a.spotify, r);
    }
  }
  const residents = [...seen.values()].filter((r) => r.years.length >= 3).sort((a, b) => b.years.length - a.years.length || a.years[0] - b.years[0]).slice(0, 12);
  return { years, residents };
}

export default function LineupsPage() {
  const { years, residents } = galleryData();
  const first = years[0].year;
  const last = years.at(-1)!.year;
  return (
    <ComicSectionLayout eyebrow="auditory cortex · by year" title="lineups">
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="max-w-2xl border-l border-cyan/25 pl-5 lg:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">one festival a year · {first} – {last}</p>
          <p className="mt-3 text-sm leading-7 text-text-secondary">
            If every year of my listening were a festival, this is who would play it. Every edition of <span className="text-white/85">{SERIES}</span> is named for how the year sounded, crossed with whatever else I was
            into: physics, neurons, oceans, ski lifts, fourth downs, machine learning. Each bill comes from my Spotify Wrapped, what I actually played most, and from every song I
            saved to my playlists that year, dated by when I added it. Before 2017 there is no Wrapped, so those years come from the library alone. Open a flyer
            and pick a name to hear them.
          </p>
          <p className="mt-3 text-[13px] text-white/45">
            For the nights themselves, see the{' '}
            <Link href="/concerts" className="text-white/75 hover:text-cyan">
              concerts
            </Link>
            .
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-4 self-end lg:col-span-5">
          {(
            [
              [spotifyLibrary.songs.toLocaleString('en-US'), 'songs saved'],
              [spotifyLibrary.artists.toLocaleString('en-US'), 'artists'],
              [String(years.length), 'lineups'],
            ] as const
          ).map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">{label}</dt>
              <dd className="text-3xl font-extralight tracking-tight text-white">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-14">
        <LineupGallery years={years} residents={residents} series={SERIES} />
      </div>

      <nav className="mt-20 flex flex-wrap gap-6 border-t border-white/8 pt-8 font-mono text-[10px] uppercase tracking-[0.16em]">
        <Link href="/concerts" className="text-white/45 hover:text-cyan">
          ← Concerts
        </Link>
        <Link href="/life" className="text-white/45 hover:text-cyan">
          Life
        </Link>
      </nav>
    </ComicSectionLayout>
  );
}
