import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { TravelGlobeSection } from '@/components/travel/TravelGlobeSection';
import { animalsOf, spanLabel } from '@/components/travel/places';
import { allChapters, allTrips, dayTrips, globePins, travelStats } from '@/src/data/travel';

export const metadata: Metadata = {
  title: 'Travels',
  description: 'Every place I have lived, every trip and every day out, on one globe: the story my photos tell.',
  alternates: { canonical: '/travel' },
  // Staging only: the location and chapter inventory still needs owner review.
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Travels | Sids Neural Net',
    description: 'Places lived, trips taken and days out, from my own photo library.',
    url: '/travel',
  },
};

const pad = (n: number) => String(n).padStart(2, '0');

export default function TravelPage() {
  const stats = travelStats();
  const trips = allTrips().reverse();
  const chapters = allChapters();

  return (
    <ComicSectionLayout eyebrow="visual cortex · places" title="travels">
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="max-w-2xl border-l border-cyan/25 pl-5 lg:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">field log · where the photos were taken</p>
          <p className="mt-3 text-sm leading-7 text-text-secondary">
            Every place I have lived, every trip and every day out, from my own photo library. Diamonds are homes, filled
            dots are trips with their own page, and rings are day trips. Each trip has its timeline, highlights and the
            animals I met there.
          </p>
        </div>
        <dl className="grid grid-cols-4 gap-4 self-end lg:col-span-5">
          {(
            [
              [pad(stats.trips), 'trips'],
              [pad(stats.dayTrips), 'day trips'],
              [pad(stats.countries), 'countries'],
              [pad(stats.homes), 'chapters'],
            ] as const
          ).map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">{label}</dt>
              <dd className="text-3xl font-extralight tracking-tight text-white">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-12">
        <TravelGlobeSection pins={globePins()} />
      </div>

      <section aria-labelledby="chapters-heading" className="mt-20 border-t border-white/8 pt-12">
        <h2 id="chapters-heading" className="text-3xl font-light tracking-tight text-white">
          Chapters
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/40">The places I have called home, in order.</p>
        <ol className="m-0 mt-8 grid list-none gap-px border border-white/8 bg-white/8 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {chapters.map((c, i) => (
            <li key={c.id} className="bg-black">
              <Link href={`/travel/${c.id}`} className="group block h-full p-5 transition hover:bg-white/[0.03]">
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-amber/60">
                  {pad(i + 1)} · {spanLabel(c.from, c.to)}
                </p>
                <p className="mt-3 text-lg font-light text-white group-hover:text-cyan">{c.title}</p>
                <p className="mt-2 text-xs leading-5 text-white/40">{c.summary}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="trips-heading" className="mt-20 border-t border-white/8 pt-12">
        <h2 id="trips-heading" className="text-3xl font-light tracking-tight text-white">
          Trips
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/40">Newest first. Each opens its own page.</p>
        <ol className="m-0 mt-8 list-none divide-y divide-white/8 border-y border-white/8 p-0">
          {trips.map((t) => {
            const animals = animalsOf(t).length;
            return (
              <li key={t.id}>
                <Link
                  href={`/travel/${t.id}`}
                  className="group grid gap-2 py-5 transition sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35 sm:col-span-2">
                    {spanLabel(t.from, t.to)}
                  </span>
                  <span className="text-xl font-light tracking-tight text-white group-hover:text-cyan sm:col-span-4">{t.title}</span>
                  <span className="text-sm leading-6 text-white/45 sm:col-span-4">{t.summary}</span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-white/30 sm:col-span-2 sm:text-right">
                    {t.country}
                    {animals > 0 && ` · ${animals} animals`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="days-heading" className="mb-12 mt-20 border-t border-white/8 pt-12">
        <h2 id="days-heading" className="text-3xl font-light tracking-tight text-white">
          Day trips
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-white/40">Days out from home, filed under the chapter they belong to.</p>
        <ul className="m-0 mt-8 grid list-none gap-x-8 gap-y-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {dayTrips.map((d) => (
            <li key={d.id}>
              <Link href={`/travel/${d.chapter}#day-${d.id}`} className="group block">
                <span className="text-base font-light text-white group-hover:text-cyan">{d.title}</span>
                <span className="ml-2 font-mono text-[8px] uppercase tracking-[0.14em] text-white/30">
                  {d.dates.length > 1 ? `${d.dates.length} visits` : d.dates[0].slice(0, 4)}
                </span>
                {d.note && <span className="mt-1 block text-xs leading-5 text-white/40">{d.note}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </ComicSectionLayout>
  );
}
