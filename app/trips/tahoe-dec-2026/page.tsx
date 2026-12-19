import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { VisualMotionGallery } from '@/components/visual-archive/VisualMotionGallery';
import { TAHOE_MEDIA_BASE, tahoeCuratedClips } from '@/src/data/tahoeTrip';
import { clipResortByDay, clipTierMeta, tahoeClipRanking, type ClipTier } from '@/src/data/clipRanking';
import MountainTrack3D from '@/components/ski/MountainTrack3D';
import { skiSeasons } from '@/src/data/skiSeason';

export const metadata: Metadata = {
  title: 'Tahoe, December 2026',
  description:
    'Kings Beach base, Palisades Olympic Valley and Alpine Meadows ski days, Tahoe Live with GRiZ — seven curated point-of-view clips, run stats, and a ranked index of all 39 recordings.',
  alternates: { canonical: '/trips/tahoe-dec-2026' },
  openGraph: {
    title: 'Tahoe, December 2026 | Sids Neural Net',
    description: 'Two ski days, Tahoe Live, and seven curated clips from Lake Tahoe.',
    url: '/trips/tahoe-dec-2026',
    images: [{ url: `${TAHOE_MEDIA_BASE}/0312.jpg`, width: 1280, height: 720, alt: 'Snowy traverse through trees with sunlit mountain peaks beyond' }],
  },
};

const trip = skiSeasons[0].trips[0];
const tierOrder: ClipTier[] = ['S', 'A', 'B', 'C', 'D'];
const tierCounts = tierOrder.map((tier) => ({
  tier,
  count: tahoeClipRanking.filter((clip) => clip.tier === tier).length,
}));

const story = [
  {
    when: 'Dec 10–13 · base',
    heading: 'Kings Beach, on the north shore',
    body: 'Four days based in Kings Beach — close enough to chase snow by day and music by night, quiet enough to actually sleep between them.',
  },
  {
    when: 'Dec 11 · Palisades Tahoe — Olympic Valley',
    heading: 'Sun, then quiet trees',
    body: '15 runs, 14.8 miles, 43.5 mph top speed. Bright midday pines first, a shaded late-afternoon tree run to close. The camera spent part of this day tilted at helmets and snow; those clips are ranked and labelled below, but they stay in the family archive.',
  },
  {
    when: 'Dec 12 · Palisades + Tahoe Live',
    heading: 'A festival day in the mountains',
    body: 'Saturday at Palisades for Tahoe Live — gates in the afternoon, GRiZ closing the night. No camera footage from this day; it lives here as the trip\u2019s loud, bright middle chapter. Sunday\u2019s festival day was skipped for the snow instead.',
  },
  {
    when: 'Dec 13 · Alpine Meadows (Palisades Tahoe)',
    heading: 'The long way down, into last light',
    body: '11 runs, 11.9 miles, 40.6 mph top speed. A steep ridge line, tracked snow between rock and pine, groomers easing toward the base — and a golden-hour traverse to close the trip.',
  },
];

export default function TahoeDec2026Page() {
  return (
    <ComicSectionLayout eyebrow="trips · lake tahoe" title="tahoe, december 2026">
      <section className="relative mb-10 max-w-5xl overflow-hidden border border-white/10 bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${TAHOE_MEDIA_BASE}/0278.jpg`}
          alt="Sunlit snow between tall pine trees, seen from a skier point of view"
          decoding="async"
          className="aspect-[16/9] w-full object-cover"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        <span className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7">
          <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/80">
            dec 10–13, 2026 · kings beach · palisades olympic valley · tahoe live · alpine meadows
          </span>
          <span className="mt-2 block max-w-2xl text-3xl font-light tracking-tight text-white sm:text-5xl">
            Two ski days, one festival night, last light.
          </span>
          <span className="mt-3 block max-w-xl text-sm leading-6 text-white/70">
            Filmed selectively — the good portions of runs, not whole descents. Seven clips
            below, each checked frame by frame; all 39 recordings are labelled and ranked at
            the bottom.
          </span>
        </span>
      </section>

      <section aria-label="Trip story" className="mb-16 max-w-5xl">
        <div className="grid gap-3 sm:grid-cols-2">
          {story.map((chapter) => (
            <article key={chapter.when} className="border border-white/10 bg-white/[0.02] p-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/60">{chapter.when}</p>
              <h2 className="mt-2 text-lg font-light tracking-tight text-white">{chapter.heading}</h2>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{chapter.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Best of the trip" className="mb-20 max-w-5xl">
        <div className="mb-7 border-b border-white/8 pb-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/55">s tier · best of · ~4:36</p>
          <h2 className="mt-2 text-2xl font-light tracking-tight text-white">The seven that carry the trip</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
            In story order: pines in bright sun, quiet trees, off the ridge, rock and pine, the
            run home, last groomer, golden hour. Longer clips are excluded for now and ranked
            for later analysis below — nothing unverified is published as video.
          </p>
        </div>
        <VisualMotionGallery entries={tahoeCuratedClips} />
      </section>

      <section aria-label="Run stats" className="mb-20 max-w-5xl">
        <div className="mb-7 border-b border-white/8 pb-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/55">the numbers · slopes</p>
          <h2 className="mt-2 text-2xl font-light tracking-tight text-white">Vertical, speed, and time on snow</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
            Run stats from Slopes. Alpine Meadows is rebuilt as an interactive 3D mountain from
            the real GPX track — runs coloured by speed, lifts in black, draped over open
            terrain data. Palisades shows its Slopes graphic until that GPX is exported.
          </p>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {trip.activities.map((activity) => (
            <article key={activity.id} className="border border-white/10 bg-white/[0.02] p-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/60">
                {activity.date} · {activity.window} · {activity.source}
              </p>
              <h3 className="mt-2 text-lg font-light tracking-tight text-white">{activity.resort}</h3>
              <dl className="mt-4 grid grid-cols-3 gap-3">
                {[
                  [`${activity.runs}`, '', 'runs'],
                  [`${activity.distanceMi}`, 'mi', 'skiing distance'],
                  [activity.verticalDescendedFt.toLocaleString('en-US'), 'ft', 'vertical downhill'],
                  [`${activity.topSpeedMph}`, 'mph', 'top speed'],
                  [activity.tallestRunFt.toLocaleString('en-US'), 'ft', 'tallest run'],
                  [`${activity.longestRunMi}`, 'mi', 'longest run'],
                ].map(([value, unit, label]) => (
                  <div key={label}>
                    <dd className="text-2xl font-light tracking-tight text-white">
                      {value}
                      {unit ? <span className="ml-1 text-xs text-white/40">{unit}</span> : null}
                    </dd>
                    <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] text-white/40">{label}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                apple health · active {activity.activeHours} h · heart rate avg {activity.heartRateAvg} · max {activity.heartRateMax} bpm
              </p>
              <MountainTrack3D
                title={`${activity.resort} — ${activity.date}`}
                fallbackImageSrc={activity.shareImageSrc}
                gpxSrc={activity.gpxSrc}
                terrainSrc={activity.terrainSrc}
                osmSrc={activity.osmSrc}
              />
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Clip ranking" className="mb-16 max-w-5xl" id="clip-ranking">
        <div className="mb-7 border-b border-white/8 pb-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/55">the whole card, ranked</p>
          <h2 className="mt-2 text-2xl font-light tracking-tight text-white">All 39 recordings, labelled</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-text-secondary">
            Every clip from the two ski days, tiered honestly. Labels only where frames were
            actually checked; longer unverified clips are excluded for now and queued for later
            analysis, in priority order.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {tierCounts.map(({ tier, count }) => (
              <span
                key={tier}
                title={clipTierMeta[tier].blurb}
                className="border border-cyan/20 bg-cyan/[0.04] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan/80"
              >
                {clipTierMeta[tier].name} · {count}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto border border-white/10">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03] font-mono text-[8px] uppercase tracking-[0.16em] text-white/40">
                <th className="px-4 py-3 font-normal">tier · rank</th>
                <th className="px-4 py-3 font-normal">clip</th>
                <th className="px-4 py-3 font-normal">day · time</th>
                <th className="px-4 py-3 font-normal">length</th>
                <th className="px-4 py-3 font-normal">label</th>
              </tr>
            </thead>
            <tbody>
              {tierOrder.flatMap((tier) =>
                tahoeClipRanking
                  .filter((clip) => clip.tier === tier)
                  .map((clip) => (
                    <tr key={clip.clip} className="border-b border-white/5 text-white/60 last:border-0">
                      <td className="px-4 py-2.5 font-mono text-xs text-cyan/80">
                        {clip.tier} · {clip.rank}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs text-white/80">{clip.clip}</td>
                      <td className="px-4 py-2.5">
                        {clip.day} · {clipResortByDay[clip.day]} <span className="font-mono text-xs">{clip.time}</span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs">{clip.duration}</td>
                      <td className="px-4 py-2.5 text-xs" title={clip.reason}>
                        {clip.label}
                        {clip.tags.length ? (
                          <span className="text-white/35"> — {clip.tags.join(' · ')}</span>
                        ) : null}
                      </td>
                    </tr>
                  )),
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-8 text-sm text-text-secondary">
          <Link href="/trips" className="text-cyan/80 underline-offset-4 transition hover:text-cyan hover:underline">
            ← all trips
          </Link>
          <span className="mx-3 text-white/20">·</span>
          <Link href="/life" className="text-cyan/80 underline-offset-4 transition hover:text-cyan hover:underline">
            athletic profile
          </Link>
          <span className="mx-3 text-white/20">·</span>
          <Link href="/photography" className="text-cyan/80 underline-offset-4 transition hover:text-cyan hover:underline">
            visual cortex
          </Link>
        </p>
      </section>
    </ComicSectionLayout>
  );
}
