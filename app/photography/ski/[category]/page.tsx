import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ClipGrid } from '@/components/ski/ClipCard';
import { CategoryRail, SkiFooter } from '@/components/ski/SkiChrome';
import { SkiTheatre } from '@/components/ski/SkiTheatre';
import { categories, categoryBySlug, clipsIn, formatSeconds } from '@/src/data/ski';

type Params = { category: string };

/** A page for every category that has at least one clip; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return categories().map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { category } = await params;
  const cat = categoryBySlug(category);
  if (!cat) return {};
  const cover = clipsIn(cat.id)[0];
  return {
    title: `${cat.title} · Ski`,
    description: cat.blurb || `My ${cat.title.toLowerCase()} ski clips.`,
    alternates: { canonical: `/photography/ski/${cat.slug}` },
    openGraph: {
      title: `${cat.title} · Ski | Sids Neural Net`,
      description: cat.blurb,
      url: `/photography/ski/${cat.slug}`,
      ...(cover ? { images: [cover.poster] } : {}),
    },
  };
}

export default async function SkiCategoryPage({ params }: { params: Promise<Params> }) {
  const { category } = await params;
  const cat = categoryBySlug(category);
  const clips = cat ? clipsIn(cat.id) : [];
  if (!cat || clips.length === 0) notFound();
  const seconds = clips.reduce((s, c) => s + c.durationS, 0);

  return (
    <ComicSectionLayout eyebrow={`ski · ${cat.kicker}`} title={cat.title.toLowerCase()}>
      <nav aria-label="Breadcrumb" className="-mt-4 mb-6 font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">
        <Link href="/photography" className="transition hover:text-cyan">
          visual cortex
        </Link>{' '}
        /{' '}
        <Link href="/photography/ski" className="transition hover:text-cyan">
          ski
        </Link>{' '}
        / <span className="text-white/55">{cat.title.toLowerCase()}</span>
      </nav>

      <section className="mb-10 max-w-3xl border-l border-cyan/25 pl-5">
        {cat.blurb && <p className="text-sm leading-7 text-text-secondary">{cat.blurb}</p>}
        <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">
          {clips.length} {clips.length === 1 ? 'clip' : 'clips'} · {formatSeconds(seconds)} · best first
        </p>
      </section>

      <CategoryRail categories={categories()} current={cat.id} />

      <SkiTheatre items={clips} label={`ski · ${cat.title.toLowerCase()}`}>
        <ClipGrid clips={clips} />
      </SkiTheatre>

      <SkiFooter />
    </ComicSectionLayout>
  );
}
