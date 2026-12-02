import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ConcertExplorer, type TripLink } from '@/components/concerts/ConcertExplorer';
import { artistIndex, concertStats, concertsByDate } from '@/src/data/concerts';
import { dayTrips, findPage } from '@/src/data/travel';

export const metadata: Metadata = {
  title: 'Concerts',
  description: 'Every show I have been to, from EDC and Ultra to small Houston club nights, and every artist I have seen.',
  alternates: { canonical: '/concerts' },
  openGraph: {
    title: 'Concerts | Sids Neural Net',
    description: 'Every show and every artist, from festivals to club nights.',
    url: '/concerts',
  },
};

const pad = (n: number) => String(n).padStart(2, '0');

export default function ConcertsPage() {
  const list = concertsByDate();
  const stats = concertStats(list);
  const top = artistIndex(list).slice(0, 6);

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
            From EDC and Ultra to Houston club nights at Stereo Live and 9PM, every show I have been to and every artist I
            saw. Where a date is shown, it comes from the published lineup, and a filled dot means my own videos from that
            night back it up. Shows with an open dot are still being matched to a night.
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
        <ConcertExplorer concerts={list} trips={trips} />
      </div>

      <nav className="mt-20 flex flex-wrap gap-6 border-t border-white/8 pt-8 font-mono text-[10px] uppercase tracking-[0.16em]">
        <Link href="/travel" className="text-white/45 hover:text-cyan">
          ← Travels
        </Link>
        <Link href="/life" className="text-white/45 hover:text-cyan">
          Life
        </Link>
      </nav>
    </ComicSectionLayout>
  );
}
