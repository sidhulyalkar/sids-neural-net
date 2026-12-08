import type { Metadata } from 'next';
import Link from 'next/link';
import {galleryWorldHref} from '@/lib/world/galleryLinks';
import { ArrowUpRight } from 'lucide-react';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { VisualArchiveGallery } from '@/components/visual-archive';
import { VisualMotionGallery } from '@/components/visual-archive/VisualMotionGallery';
import { visualArchive } from '@/src/data/visualArchive';
import { visualMotion } from '@/src/data/visualMotion';
import { categories as skiCategories, picks as skiPicks, stats as skiStats } from '@/src/data/ski';

export const metadata: Metadata = {
  title: 'Visual Cortex',
  description: 'A high-resolution archive for field photography, action-camera motion, and visual experiments.',
  alternates: {
    canonical: '/photography',
  },
  openGraph: {
    title: 'Visual Cortex | Sids Neural Net',
    description: 'A darkroom-style visual cortex for curated field images and motion.',
    url: '/photography',
  },
};

/** The way into the ski pages, once there is ski footage to show. */
function SkiDoor() {
  const s = skiStats();
  const cover = skiPicks(undefined, 1)[0];
  if (!s.clips || !cover) return null;
  const cats = skiCategories().slice(0, 4).map((c) => c.title.toLowerCase());
  return (
    <Link
      href="/photography/ski"
      className="group relative mb-6 grid overflow-hidden border border-white/10 bg-black/35 outline-none transition hover:border-cyan/35 focus-visible:border-cyan/70 sm:grid-cols-[1.4fr_1fr]"
    >
      <span className="relative block aspect-[16/9] overflow-hidden sm:aspect-auto sm:min-h-[15rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover.poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-85 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100" />
        <span className="absolute inset-0 bg-gradient-to-r from-transparent to-black/50" />
      </span>
      <span className="flex flex-col justify-between gap-6 p-6">
        <span>
          <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/55">collection</span>
          <span className="mt-2 flex items-center gap-2 text-2xl font-light tracking-tight text-white">
            Ski <ArrowUpRight className="h-4 w-4 text-white/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" aria-hidden="true" />
          </span>
          <span className="mt-2 block text-sm leading-6 text-white/45">My best ski moments, rated and sorted by hand: {cats.join(', ')}.</span>
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/30">
          {s.days} days · {s.clips} clips · {s.categories} categories
        </span>
      </span>
    </Link>
  );
}

export default function PhotographyPage() {
  return (
    <ComicSectionLayout eyebrow="archive" title="visual cortex">
      <section className="mb-14 max-w-3xl border-l border-cyan/25 pl-5 sm:mb-20">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">still light · moving light</p>
        <p className="mt-3 text-sm leading-7 text-text-secondary">
          Photography remains the fast first layer. Motion is poster-first and only loads when requested, preserving room for high-bitrate DJI footage without making every visit download a film reel.
        </p>
      </section>

      <p className="mb-8 text-sm"><Link href={galleryWorldHref("photos")} className="text-cyan hover:underline">
        Enter the 3D waterfall photo gallery in Sid’s iLand
      </Link></p>
      <section aria-labelledby="visual-motion-heading" className="mb-20 sm:mb-28">
        <div className="mb-7 flex items-end justify-between gap-4 border-b border-white/8 pb-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/55">motion studies</p>
            <h2 id="visual-motion-heading" className="mt-2 text-2xl font-light tracking-tight text-white">Action-camera records</h2>
          </div>
          <p className="hidden font-mono text-[8px] uppercase tracking-[0.16em] text-white/25 sm:block">manual quality · fullscreen · lazy load</p>
        </div>
        <Link
          href="/photography/marine"
          className="group relative mb-5 block overflow-hidden border border-white/10 bg-black"
          aria-label="Marine encounters: footage and field notes on the animals I have met in the ocean"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/marine/blue-whale.jpg"
            alt="The mottled back of a blue whale surfacing off Los Cabos"
            loading="lazy"
            decoding="async"
            className="aspect-[1920/742] w-full object-cover opacity-80 transition duration-700 group-hover:scale-[1.015] group-hover:opacity-100"
          />
          <span className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/25 to-transparent" />
          <span className="absolute inset-y-0 left-0 flex max-w-md flex-col justify-end p-5 sm:p-8">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/70">field notes · ocean</span>
            <span className="mt-2 text-2xl font-light tracking-tight text-white sm:text-3xl">Marine encounters</span>
            <span className="mt-2 hidden text-sm leading-6 text-white/55 sm:block">
              A blue whale off Los Cabos, sharks and stingrays on a Moʻorea sandbar, and manta rays in Bora Bora.
            </span>
            <span className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-white/50 transition group-hover:text-cyan">enter →</span>
          </span>
        </Link>
        <SkiDoor />
        <Link
          href="/photography/wild"
          className="group mb-8 flex items-center justify-between gap-4 border border-white/10 px-5 py-4 transition hover:border-cyan/30"
          aria-label="Wild animals: every animal I have photographed in the wild"
        >
          <span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/60">field log · land, sky and shore</span>
            <span className="mt-1 block text-lg font-light tracking-tight text-white">Wild animals</span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45 transition group-hover:text-cyan">enter →</span>
        </Link>
        <Link
          href="/travel"
          className="group mb-8 flex items-center justify-between gap-4 border border-white/10 px-5 py-4 transition hover:border-cyan/30"
          aria-label="Travels: every trip and the places I have lived, on a globe"
        >
          <span>
            <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/60">atlas · trips and chapters</span>
            <span className="mt-1 block text-lg font-light tracking-tight text-white">Travels</span>
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45 transition group-hover:text-cyan">enter →</span>
        </Link>
        <VisualMotionGallery entries={visualMotion} />
      </section>

      <section aria-labelledby="visual-stills-heading">
        <div className="mb-7 border-b border-white/8 pb-4">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/55">still archive</p>
          <h2 id="visual-stills-heading" className="mt-2 text-2xl font-light tracking-tight text-white">Field imagery</h2>
        </div>
        {visualArchive.length ? (
          <VisualArchiveGallery entries={visualArchive} />
        ) : (
          <section className="max-w-2xl border-l border-cyan/25 pl-5">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan/70">curation in progress</p>
            <p className="mt-3 text-sm leading-7 text-text-secondary">
              The public visual cortex is intentionally quiet until selected images are ready.
            </p>
          </section>
        )}
      </section>
    </ComicSectionLayout>
  );
}
