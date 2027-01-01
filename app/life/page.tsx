import { Metadata } from 'next';
import { Mountain, Gamepad2, Utensils, Tv, Waves, Dog, Heart, Flame } from 'lucide-react';
import Link from 'next/link';
import { personalRecords, seasonTotals, skiSeasons, trackedTotals } from '@/src/data/skiSeason';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';

export const metadata: Metadata = {
  title: 'Life',
  description: 'Adventures, interests, and life outside the lab.',
  alternates: {
    canonical: '/life',
  },
  openGraph: {
    title: 'Life | Sids Neural Net',
    description: 'Personal interests, field attention, and life outside the lab.',
    url: '/life',
  },
};

const interests = [
  { icon: Mountain, title: 'Adventure', description: 'Hiking, backpacking, trails with Shasta.', color: 'green' },
  { icon: Waves, title: 'Water Sports', description: 'Surfing, paddleboarding, California coast.', color: 'cyan' },
  { icon: Gamepad2, title: 'Gaming', description: 'Hollow Knight, Silksong, Elden Ring, Valorant, Valheim.', color: 'violet' },
  { icon: Flame, title: 'Anime', description: 'Blue Lock, Fire Force, SLF.', color: 'rose' },
  { icon: Tv, title: 'TV & Comedy', description: 'Community, South Park, Breaking Bad, Severance, The League.', color: 'green' },
  { icon: Utensils, title: 'Food', description: 'Cooking, new cuisines, local spots.', color: 'amber' },
];



export default function LifePage() {
  return (
    <ComicSectionLayout
      eyebrow="personal"
      title="life"
    >
      <div className="max-w-3xl space-y-8">
        {/* Shasta Section */}
        <section className="node-shell p-5">
          <div className="flex flex-col sm:flex-row gap-5">
            <div className="flex h-32 w-32 flex-shrink-0 items-center justify-center border border-rose/20 bg-gradient-to-br from-amber/10 to-rose/10">
              <Dog className="w-12 h-12 text-rose/50" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-4 h-4 text-rose" />
                <h2 className="font-mono text-sm uppercase tracking-wide text-text-primary">Shasta</h2>
              </div>
              <p className="text-sm text-text-secondary">
                Trail scout, snow enthusiast, morale engineer.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-2 py-0.5 text-xs bg-rose/10 text-rose">Trail Expert</span>
                <span className="px-2 py-0.5 text-xs bg-amber/10 text-amber">Snow Enthusiast</span>
              </div>
            </div>
          </div>
        </section>

        {/* Trips */}
        <section className="node-shell p-5">
          <div className="mb-2 flex items-center gap-2">
            <Mountain className="w-4 h-4 text-cyan" />
            <h2 className="font-mono text-sm uppercase tracking-wide text-text-primary">Trips</h2>
          </div>
          <p className="text-sm text-text-secondary">
            Mountain days, curated. Latest:{' '}
            <Link href="/trips/tahoe-dec-2026" className="text-cyan/90 underline-offset-4 hover:underline">
              Tahoe, December 2026
            </Link>{' '}
            — two ski days in seven short clips.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/trips" className="font-mono text-xs uppercase tracking-wide text-cyan/80 underline-offset-4 hover:text-cyan hover:underline">
              all trips →
            </Link>
          </p>
        </section>

        {/* Ski / athletic profile */}
        <section className="node-shell p-5" aria-label="Ski profile">
          <div className="mb-2 flex items-center gap-2">
            <Mountain className="w-4 h-4 text-cyan" />
            <h2 className="font-mono text-sm uppercase tracking-wide text-text-primary">Ski · athletic profile</h2>
          </div>
          <p className="text-sm text-text-secondary">
            Tracked days shown ({trackedTotals.skiDays} days, Slopes):{' '}
            {trackedTotals.runs} runs · {trackedTotals.distanceMi.toFixed(1)} mi ·{' '}
            {trackedTotals.verticalDescendedFt.toLocaleString('en-US')} ft vertical ·{' '}
            {trackedTotals.topSpeedMph} mph top speed.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              [`${personalRecords.topSpeed.topSpeedMph} mph`, `top speed · ${personalRecords.topSpeed.resort}, ${personalRecords.topSpeed.date}`],
              [`${personalRecords.biggestVerticalDay.verticalDescendedFt.toLocaleString('en-US')} ft`, `biggest vertical day · ${personalRecords.biggestVerticalDay.resort}, ${personalRecords.biggestVerticalDay.date}`],
              [`${personalRecords.longestDay.distanceMi} mi`, `longest day · ${personalRecords.longestDay.resort}, ${personalRecords.longestDay.date}`],
              [`${personalRecords.tallestRun.tallestRunFt.toLocaleString('en-US')} ft`, `tallest run · ${personalRecords.tallestRun.resort}, ${personalRecords.tallestRun.date}`],
            ].map(([value, label]) => (
              <div key={label} className="border border-white/10 bg-white/[0.02] p-3">
                <p className="text-xl font-light tracking-tight text-white">{value}</p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] text-white/40">{label}</p>
              </div>
            ))}
          </div>
          {skiSeasons.map((season) => {
            const totals = seasonTotals(season);
            return (
              <div key={season.id} className="mt-6">
                <h3 className="font-mono text-xs uppercase tracking-wide text-cyan/80">{season.label}</h3>
                <p className="mt-1 text-sm text-text-secondary">
                  {totals.skiDays} ski days · {totals.runs} runs · {totals.distanceMi.toFixed(1)} mi ·{' '}
                  {totals.verticalDescendedFt.toLocaleString('en-US')} ft vertical · {totals.topSpeedMph} mph top
                </p>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {season.trips.flatMap((trip) => trip.activities).map((activity) => (
                    <figure key={activity.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activity.shareImageSrc}
                        alt={`Slopes graphic — ${activity.resort}, ${activity.date}: ${activity.runs} runs, ${activity.verticalDescendedFt.toLocaleString('en-US')} ft, ${activity.topSpeedMph} mph top speed`}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[9/16] w-full border border-white/10 object-cover"
                      />
                      <figcaption className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/40">
                        {activity.resort} · {activity.date}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            );
          })}
          <p className="mt-4 text-sm text-text-secondary">
            Latest trip:{' '}
            <Link href="/trips/tahoe-dec-2026" className="text-cyan/90 underline-offset-4 hover:underline">
              Tahoe, December 2026
            </Link>{' '}
            — Palisades Olympic Valley, Tahoe Live, Alpine Meadows in interactive 3D.
          </p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <Link href="/trips" className="font-mono text-xs uppercase tracking-wide text-cyan/80 underline-offset-4 hover:text-cyan hover:underline">
              all trips →
            </Link>
            <Link href="/photography" className="font-mono text-xs uppercase tracking-wide text-cyan/80 underline-offset-4 hover:text-cyan hover:underline">
              visual cortex →
            </Link>
          </p>
        </section>

        {/* Interests */}
        <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {interests.map((interest) => {
            const Icon = interest.icon;
            return (
              <div key={interest.title} className="border border-white/10 bg-white/[0.02] p-4">
                <Icon className="w-5 h-5 mb-2" style={{ color: `var(--${interest.color})` }} />
                <h3 className="font-mono text-xs uppercase tracking-wide text-text-primary">{interest.title}</h3>
                <p className="text-xs text-text-muted mt-1">{interest.description}</p>
              </div>
            );
          })}
        </section>
      </div>
    </ComicSectionLayout>
  );
}
