import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ClipCard } from '@/components/ski/ClipCard';
import { DayLog } from '@/components/ski/DayLog';
import { SkiArchive } from '@/components/ski/SkiArchive';
import { SkiHero } from '@/components/ski/SkiHero';
import { CategoryTiles, SkiEmpty, SkiFooter, SkiSection } from '@/components/ski/SkiChrome';
import { SkiTheatre } from '@/components/ski/SkiTheatre';
import { categories, formatSeconds, picks, showcaseClips, skiCollection, skiDays, stats } from '@/src/data/ski';

const lead = picks()[0];

export const metadata: Metadata = {
  title: 'Ski',
  description: 'My skiing, from action-camera footage I rated and sorted myself: the best moments, by category and by day.',
  alternates: { canonical: '/photography/ski' },
  openGraph: {
    title: 'Ski | Sids Neural Net',
    description: 'The best moments from my ski days, by category and by day.',
    url: '/photography/ski',
    ...(skiCollection.reel || lead ? { images: [skiCollection.reel?.poster ?? lead!.poster] } : {}),
  },
};

export default function SkiPage() {
  const all = showcaseClips();
  const top = picks();
  const cats = categories();
  const days = skiDays();
  const s = stats();

  return (
    <ComicSectionLayout eyebrow="visual cortex · motion" title="ski chronicles">
      <nav aria-label="Breadcrumb" className="-mt-4 mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-white/30">
        <Link href="/photography" className="transition hover:text-cyan">
          visual cortex
        </Link>{' '}
        / <span className="text-white/55">ski</span>
      </nav>

      {all.length === 0 ? (
        <SkiEmpty>
          The ski archive fills from Adventure-Klip once clips are rated, trimmed and exported. Nothing is shown until I have
          picked it.
        </SkiEmpty>
      ) : (
        <SkiTheatre items={all} label="ski">
          <nav aria-label="Explore ski archive" className="mb-8 flex flex-wrap gap-2 text-xs text-white/70">
            {[['Featured film', '#ski-film'], ['Selected lines', '#ski-picks'], ['Categories', '#ski-categories'], ['Ski days', '#ski-days'], ['All clips', '#ski-archive']].filter(([,href]) => href !== '#ski-categories' || cats.length > 0).filter(([,href]) => href !== '#ski-days' || days.length > 0).map(([label,href]) => <a key={href} href={href} className="rounded border border-white/15 px-3 py-2 transition hover:border-cyan/60 hover:text-white">{label}</a>)}
          </nav>
          <div id="ski-film" className="mb-16 scroll-mt-24 sm:mb-24">
            <SkiHero reel={skiCollection.reel} lead={lead} />
            <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-y-4 sm:grid-cols-4">
              {(
                [
                  ['days', s.days],
                  ['clips', s.clips],
                  ['categories', s.categories],
                  ['footage', formatSeconds(s.seconds)],
                ] as const
              ).map(([term, value]) => (
                <div key={term} className="border-l border-white/10 pl-3">
                  <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">{term}</dt>
                  <dd className="mt-1 text-2xl font-light tracking-tight text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {top.length > 0 && (
            <SkiSection id="ski-picks" kicker="the best of it" title="Selected lines" aside="starred best · five stars">
              <div className="grid gap-x-5 gap-y-10 lg:grid-cols-2">
                {top.map((clip, i) => (
                  <ClipCard key={clip.id} clip={clip} size={i < 2 ? 'feature' : 'normal'} priority={i < 2} />
                ))}
              </div>
            </SkiSection>
          )}

          {cats.length > 0 && (
            <SkiSection id="ski-categories" kicker="by what happened" title="Categories" aside="sorted by hand">
              <CategoryTiles categories={cats} />
            </SkiSection>
          )}

          {days.length > 0 && (
            <SkiSection id="ski-days" kicker="logbook" title="Days on the mountain" aside="oldest first">
              <DayLog days={days} />
            </SkiSection>
          )}
          <SkiSection id="ski-archive" kicker="every approved moment" title="The archive" aside="search · sort · explore">
            <SkiArchive clips={all} />
          </SkiSection>
        </SkiTheatre>
      )}

      <SkiFooter />
    </ComicSectionLayout>
  );
}
