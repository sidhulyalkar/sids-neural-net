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
  return (
    <ComicSectionLayout eyebrow="auditory cortex · by year" title="lineups">
      <section className="grid gap-10 lg:grid-cols-12">
        <dl className="grid max-w-md grid-cols-3 gap-4 lg:col-span-5 lg:col-start-8">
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
