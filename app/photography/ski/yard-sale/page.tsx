import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ClipGrid } from '@/components/ski/ClipCard';
import { SkiEmpty } from '@/components/ski/SkiChrome';
import { SkiTheatre } from '@/components/ski/SkiTheatre';
import { failureClips, formatSeconds } from '@/src/data/ski';

/**
 * The crashes. Unlisted on purpose: not in the nav or the sitemap, not indexed, and linked
 * only from a quiet word at the foot of the ski pages.
 */
export const metadata: Metadata = {
  title: 'Yard sale',
  description: 'The runs that did not end on my feet.',
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: '/photography/ski/yard-sale' },
};

export default function YardSalePage() {
  const clips = failureClips();
  const seconds = clips.reduce((s, c) => s + c.durationS, 0);

  return (
    <ComicSectionLayout eyebrow="ski · unlisted" title="yard sale">
      <nav aria-label="Breadcrumb" className="-mt-4 mb-6 font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">
        <Link href="/photography/ski" className="transition hover:text-[#ffb08a]">
          ← back to the good runs
        </Link>
      </nav>

      <section className="mb-12 max-w-3xl border-l border-[#ffb08a]/30 pl-5">
        <p className="text-sm leading-7 text-text-secondary">
          Skis here, poles there, pride somewhere uphill. Every crash I kept, ranked the same way as everything else:
          the higher the stars, the better the wipeout.
        </p>
        {clips.length > 0 && (
          <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.18em] text-[#ffb08a]/50">
            {clips.length} {clips.length === 1 ? 'crash' : 'crashes'} · {formatSeconds(seconds)} on the ground
          </p>
        )}
      </section>

      {clips.length === 0 ? (
        <SkiEmpty>A clean record, for now. Or the evidence has not been exported yet.</SkiEmpty>
      ) : (
        <SkiTheatre items={clips} label="yard sale" tone="ember">
          <ClipGrid clips={clips} tone="ember" />
        </SkiTheatre>
      )}
    </ComicSectionLayout>
  );
}
