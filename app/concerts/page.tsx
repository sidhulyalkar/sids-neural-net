import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ConcertExplorer, type TripLink } from '@/components/concerts/ConcertExplorer';
import { Crates } from '@/components/music/Crates';
import { Insights } from '@/components/music/Insights';
import { LineupFlyer, type FlyerTier } from '@/components/music/LineupFlyer';
import { TasteDrift } from '@/components/music/TasteDrift';
import { artistIndex, concertStats, concertsByDate, concertYear, dateLabel, type Concert } from '@/src/data/concerts';
import {
  crates,
  linksFor,
  lostLandsLikes,
  mostLikedNotSeen,
  posterTiers,
  setRecordings,
  smallRoomToBigStage,
  soundcloud,
  tasteByYear,
  tasteSummary,
} from '@/src/data/music';
import { dayTrips, findPage } from '@/src/data/travel';

export const metadata: Metadata = {
  title: 'Concerts',
  description: 'Every show I have been to and every artist I have seen, billed as one lineup poster, with what I listen to between shows.',
  alternates: { canonical: '/concerts' },
  openGraph: {
    title: 'Concerts | Sids Neural Net',
    description: 'Every show and every artist, from festivals to club nights.',
    url: '/concerts',
  },
};

const pad = (n: number) => String(n).padStart(2, '0');

const dayOfYear = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000 / 366;
};

const PAIRS = ['Wooli', 'Ray Volpe', 'Kai Wachi', 'Bear Grillz', 'ATLiens'];

function flyerData(list: Concert[]) {
  const tiers: FlyerTier[] = posterTiers(list).map((t) => ({
    size: t.size,
    artists: t.artists.map((a) => {
      const l = linksFor(a.name);
      return {
        key: a.key,
        name: a.name,
        nights: [...a.shows]
          .sort((x, y) => x.sort.localeCompare(y.sort))
          .map((c) => ({ id: c.id, title: c.title, when: dateLabel(c), where: [c.venue, c.city].filter(Boolean).join(', ') })),
        soundcloud: l.soundcloud,
        spotify: l.spotify,
        verified: l.verified,
        likes: l.likes,
        track: l.track,
      };
    }),
  }));
  const first = tasteByYear[0].year;
  const shows = list
    .map((c) => ({ id: c.id, year: Number(concertYear(c)), at: dayOfYear(c.date ?? c.sort), weight: Math.min(1, (c.videos ?? 15) / 60) }))
    .filter((x) => x.year >= first);
  const showsByYear: Record<number, number> = {};
  for (const c of list) showsByYear[Number(concertYear(c))] = (showsByYear[Number(concertYear(c))] ?? 0) + 1;
  return { tiers, shows, showsByYear };
}

export default function ConcertsPage() {
  const list = concertsByDate();
  const stats = concertStats(list);
  const top = artistIndex(list).slice(0, 6);
  const { tiers, shows, showsByYear } = flyerData(list);
  const summary = tasteSummary();
  const byId = new Map(list.map((c) => [c.id, c]));
  const pairs = smallRoomToBigStage(list)
    .filter((p) => PAIRS.includes(p.artist))
    .map((p) => ({
      artist: p.artist,
      first: { id: p.first.id, title: p.first.title, venue: p.first.venue, year: concertYear(p.first) },
      later: { id: p.later.id, title: p.later.title, year: concertYear(p.later) },
    }));
  const recordings = setRecordings.map((r) => ({ ...r, concertId: r.concert, concert: byId.get(r.concert)?.title ?? r.concert }));

  const trips: Record<string, TripLink> = {};
  for (const c of list) {
    if (c.trip) {
      const page = findPage(c.trip);
      if (page) trips[c.trip] = { href: `/travel/${page.id}`, label: `Trip: ${page.title}` };
    }
    if (c.dayTrip) {
      const d = dayTrips.find((x) => x.id === c.dayTrip);
      if (d) trips[c.dayTrip] = { href: `/travel/${d.chapter}#day-${d.id}`, label: `Day out: ${d.title}` };
    }
  }

  return (
    <ComicSectionLayout eyebrow="auditory cortex · live" title="concerts">
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="max-w-2xl border-l border-cyan/25 pl-5 lg:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">set log · every show I have been to</p>
          <p className="mt-3 text-sm leading-7 text-text-secondary">
            Ten years of bass music, from EDC and Ultra to Houston club nights at Stereo Live and 9PM. The poster bills every
            artist I have seen by how often; the rest of the page is what I listen to between shows, from my SoundCloud. There is also <Link href="/lineups" className="text-white/75 hover:text-cyan">a lineup for every year</Link> of my listening. In the
            set log, a filled dot means a ticket or lineup date backed by my own videos from that night.
          </p>
          <p className="mt-3 text-[13px] text-white/45">
            Most seen:{' '}
            {top.map((a, i) => (
              <span key={a.key}>
                {i ? ', ' : ''}
                <span className="text-white/75">{a.name}</span> {a.shows.length}×
              </span>
            ))}
            .
          </p>
        </div>
        <dl className="grid grid-cols-4 gap-4 self-end lg:col-span-5">
          {(
            [
              [pad(stats.shows), 'shows'],
              [pad(stats.festivals), 'festivals'],
              [String(stats.artists), 'artists'],
              [pad(stats.venues), 'venues'],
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
        <LineupFlyer
          tiers={tiers}
          years={tasteByYear.map(({ year, likes, melodic, dubstep }) => ({ year, likes, melodic, dubstep }))}
          shows={shows}
          stats={{
            nights: stats.shows,
            venues: stats.venues,
            cities: new Set(list.map((c) => c.city).filter(Boolean)).size,
            likes: soundcloud.likes,
            from: tasteByYear[0].year,
            to: tasteByYear.at(-1)!.year,
          }}
        />
      </div>

      <div className="mt-20">
        <TasteDrift
          years={tasteByYear}
          showsByYear={showsByYear}
          summary={summary}
          chapters={[
            { label: 'San Diego', from: 2016, to: 2021 },
            { label: 'Houston', from: 2022, to: 2023 },
            { label: 'Bay Area', from: 2024, to: 2026 },
          ]}
        />
      </div>

      <div className="mt-20">
        <Insights
          pairs={pairs}
          notSeen={mostLikedNotSeen(list).slice(0, 6)}
          lostLands={lostLandsLikes}
          recordings={recordings}
          crates={{ tracks: summary.crateTracks, count: crates.length, full: summary.fullCrates }}
        />
      </div>

      <div className="mt-20">
        <Crates crates={crates} />
      </div>

      <div className="mt-20">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">set log</p>
        <h2 className="m-0 mt-2 text-2xl font-light tracking-tight text-white">Every night, newest first</h2>
      </div>
      <div className="mt-6">
        <ConcertExplorer concerts={list} trips={trips} />
      </div>

      <nav className="mt-20 flex flex-wrap gap-6 border-t border-white/8 pt-8 font-mono text-[10px] uppercase tracking-[0.16em]">
        <Link href="/travel" className="text-white/45 hover:text-cyan">
          ← Travels
        </Link>
        <Link href="/lineups" className="text-white/45 hover:text-cyan">
          Lineups by year →
        </Link>
        <Link href="/life" className="text-white/45 hover:text-cyan">
          Life
        </Link>
      </nav>
    </ComicSectionLayout>
  );
}
