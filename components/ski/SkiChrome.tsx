import Link from 'next/link';
import type { CategorySummary } from '@/src/data/ski';
import { YARD_SALE_PATH } from '@/src/data/skiCategories';
import { formatSeconds } from '@/src/data/skiFormat';

/** Section heading in the Visual Cortex style. */
export function SkiSection({
  id,
  kicker,
  title,
  aside,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  aside?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mb-20 scroll-mt-24 sm:mb-28">
      <div className="mb-7 flex items-end justify-between gap-4 border-b border-white/8 pb-4">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan/55">{kicker}</p>
          <h2 id={id} className="mt-2 text-2xl font-light tracking-tight text-white">
            {title}
          </h2>
        </div>
        {aside && <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-white/55 sm:block">{aside}</p>}
      </div>
      {children}
    </section>
  );
}

/** A tile per category, its best clip as the backdrop. */
export function CategoryTiles({ categories }: { categories: CategorySummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {categories.map((cat) => (
        <li key={cat.id}>
          <Link
            href={`/photography/ski/${cat.slug}`}
            className="group relative block aspect-[4/5] overflow-hidden border border-white/8 outline-none transition hover:border-white/30 focus-visible:border-cyan/70 sm:aspect-[4/3]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cat.cover.poster}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-70 saturate-[0.85] transition duration-700 group-hover:scale-105 group-hover:opacity-90 group-hover:saturate-100"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
            <span className="absolute inset-x-0 bottom-0 p-4">
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-cyan/60">{cat.kicker}</span>
              <span className="mt-1 block text-xl font-light tracking-tight text-white">{cat.title}</span>
              <span className="mt-1 block font-mono text-[7.5px] uppercase tracking-[0.15em] text-white/70">
                {cat.count} {cat.count === 1 ? 'clip' : 'clips'} · {formatSeconds(cat.seconds)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Category chips across the top of a category page. */
export function CategoryRail({ categories, current }: { categories: CategorySummary[]; current?: string }) {
  return (
    <nav aria-label="Ski categories" className="-mx-1 mb-10 flex flex-wrap gap-1.5">
      <Link
        href="/photography/ski"
        className="border border-white/10 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-white/45 transition hover:border-cyan/40 hover:text-cyan"
      >
        all ski
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/photography/ski/${cat.slug}`}
          aria-current={cat.id === current ? 'page' : undefined}
          className={`border px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] transition ${
            cat.id === current ? 'border-cyan/45 bg-cyan/[0.06] text-cyan' : 'border-white/10 text-white/45 hover:border-cyan/40 hover:text-cyan'
          }`}
        >
          {cat.title} <span className="text-white/25">{cat.count}</span>
        </Link>
      ))}
    </nav>
  );
}

/**
 * The foot of every ski page. The yard sale is reachable only from here, and only for those
 * who read to the end.
 */
export function SkiFooter() {
  return (
    <footer className="mt-24 border-t border-white/5 pt-6 text-center">
      <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/20">
        rated and sorted by hand in adventure-klip · every line ends{' '}
        <Link href={YARD_SALE_PATH} className="text-white/20 no-underline transition-colors duration-700 hover:text-[#ffb08a]/80 focus-visible:text-[#ffb08a]/80">
          somewhere
        </Link>
      </p>
    </footer>
  );
}

export function SkiEmpty({ children }: { children: React.ReactNode }) {
  return (
    <section className="border border-dashed border-white/10 bg-white/[0.012] p-6 sm:p-8">
      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">curation in progress</p>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-white/40">{children}</p>
    </section>
  );
}
