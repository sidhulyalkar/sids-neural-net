import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { TAHOE_MEDIA_BASE } from '@/src/data/tahoeTrip';

export const metadata: Metadata = {
  title: 'Trips',
  description: 'Field trips and mountain days — curated video and notes from time outside the lab.',
  alternates: { canonical: '/trips' },
  openGraph: {
    title: 'Trips | Sids Neural Net',
    description: 'Field trips and mountain days, starting with Tahoe in December 2026.',
    url: '/trips',
    images: [{ url: `${TAHOE_MEDIA_BASE}/0278.jpg`, width: 1280, height: 720, alt: 'Sunlit snow between tall pine trees in Tahoe' }],
  },
};

export default function TripsPage() {
  return (
    <ComicSectionLayout eyebrow="personal · field record" title="trips">
      <section className="mb-12 max-w-3xl border-l border-cyan/25 pl-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">mountains · water · roads</p>
        <p className="mt-3 text-sm leading-7 text-text-secondary">
          A quieter corner of the atlas: trips worth remembering, curated down to the moments
          that actually carry the day. Poster-first, nothing loads until you ask it to.
        </p>
      </section>

      <Link
        href="/trips/tahoe-dec-2026"
        className="group block max-w-5xl overflow-hidden border border-white/10 bg-black/35 shadow-[0_20px_60px_rgba(0,0,0,.28)]"
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${TAHOE_MEDIA_BASE}/0278.jpg`}
            alt="Sunlit snow between tall pine trees, seen from a skier point of view"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <span className="absolute left-5 top-5 border border-white/15 bg-black/45 px-2 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-white/70 backdrop-blur-md">
            featured · dec 2026
          </span>
          <span className="absolute bottom-5 left-5 right-5">
            <span className="block text-3xl font-light tracking-tight text-white sm:text-4xl">Tahoe, in December</span>
            <span className="mt-2 block max-w-xl text-sm leading-6 text-white/65">
              Kings Beach base, two ski days, Palisades and Tahoe Live with GRiZ — 39 clips
              curated to seven short films, with run stats and a ranked clip index.
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
            dec 10–13, 2026 · kings beach · 2 ski days · tahoe live · 7 curated clips
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-cyan/80 transition group-hover:text-cyan">
            watch the trip →
          </p>
        </div>
      </Link>
    </ComicSectionLayout>
  );
}
