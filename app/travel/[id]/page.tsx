import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { WildOpen, WildViewer, type WildViewerItem } from '@/components/wild/WildViewer';
import { isTaxonItalic } from '@/components/wild/items';
import { animalsOf, dayMonthYear, spanLabel } from '@/components/travel/places';
import { chapterFor, chapters, dayTripsOf, findPage, neighbours, tripFor, trips, type Chapter, type Trip } from '@/src/data/travel';
import { monthYear, type WildAnimal } from '@/src/data/wildAnimals';
import { concertsInChapter, concertsOnTrip, dateLabel, setsOf, type Concert } from '@/src/data/concerts';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return [...trips, ...chapters].map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const page = findPage(id);
  if (!page) return {};
  const cover = page.photos[0]?.src ?? animalsOf(page)[0]?.photos[0]?.src;
  return {
    title: page.title,
    description: page.summary,
    alternates: { canonical: `/travel/${page.id}` },
    openGraph: { title: `${page.title} | Sids Neural Net`, description: page.summary, url: `/travel/${page.id}`, images: cover ? [cover] : undefined },
  };
}

function Gallery({ page, animals }: { page: Trip | Chapter; animals: WildAnimal[] }) {
  const animalPhotos = animals.flatMap((a) =>
    a.photos
      .filter((p) => (page.kind === 'trip' ? tripFor(p.date)?.id === page.id : !tripFor(p.date) && chapterFor(p.date)?.id === page.id))
      .map((p) => ({ animal: a, photo: p })),
  );
  const items: WildViewerItem[] = [
    ...page.photos.map((p) => ({ src: p.src, alt: p.alt, width: p.width, height: p.height, title: p.caption ?? page.title, sub: dayMonthYear(p.date) })),
    ...animalPhotos.map(({ animal, photo }) => ({
      src: photo.src,
      alt: photo.alt,
      width: photo.width,
      height: photo.height,
      title: animal.commonName,
      sub: `${animal.scientificName} · ${dayMonthYear(photo.date)}`,
    })),
  ];
  if (items.length === 0) return null;
  const thumbs = [...page.photos.map((p) => p.thumb), ...animalPhotos.map(({ photo }) => photo.thumb)];
  return (
    <WildViewer items={items}>
      <section aria-labelledby="highlights-heading" className="border-t border-white/8 py-14">
        <h2 id="highlights-heading" className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
          highlights · {items.length} photos
        </h2>
        <div className="mt-6 columns-2 gap-3 sm:columns-3 lg:columns-4">
          {items.map((item, i) => (
            <div key={`${item.src}-${i}`} className="mb-3 break-inside-avoid">
              <WildOpen index={i} label={`${item.title}: open photo`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbs[i]}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full opacity-90 transition duration-700 group-hover:opacity-100"
                />
              </WildOpen>
            </div>
          ))}
        </div>
      </section>
    </WildViewer>
  );
}

function Animals({ animals }: { animals: WildAnimal[] }) {
  if (animals.length === 0) return null;
  return (
    <section aria-labelledby="animals-heading" className="border-t border-white/8 py-14">
      <h2 id="animals-heading" className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
        animals met · {animals.length}
      </h2>
      <ul className="m-0 mt-6 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {animals.map((a) => (
          <li key={a.id}>
            <Link href={`/photography/wild#${a.id}`} className="group flex items-baseline gap-2">
              <span className="font-light text-white group-hover:text-cyan">{a.commonName}</span>
              <span className={`text-xs text-white/30 ${isTaxonItalic(a.scientificName) ? 'italic' : ''}`}>{a.scientificName}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Live({ shows }: { shows: Concert[] }) {
  if (shows.length === 0) return null;
  return (
    <section aria-labelledby="live-heading" className="border-t border-white/8 py-14">
      <h2 id="live-heading" className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
        live · {shows.length} {shows.length === 1 ? 'show' : 'shows'}
      </h2>
      <ul className="m-0 mt-6 list-none space-y-4 p-0">
        {shows.map((c) => (
          <li key={c.id}>
            <Link href={`/concerts#${c.id}`} className="group block">
              <span className="font-light text-white group-hover:text-cyan">{c.title}</span>
              <span className="ml-2 font-mono text-[8px] uppercase tracking-[0.14em] text-white/30">{dateLabel(c)}</span>
              <span className="mt-0.5 block text-sm text-white/45">
                {setsOf(c)
                  .slice(0, 8)
                  .map((x) => x.name)
                  .join(' · ')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function TravelEntryPage({ params }: Props) {
  const { id } = await params;
  const page = findPage(id);
  if (!page) notFound();
  const animals = animalsOf(page);
  const days = page.kind === 'home' ? dayTripsOf(page.id) : [];
  const shows = page.kind === 'trip' ? concertsOnTrip(page.id) : concertsInChapter(page);
  const { prev, next } = page.kind === 'trip' ? neighbours(page.id) : {};

  return (
    <ComicSectionLayout eyebrow={page.kind === 'home' ? 'travels · chapter' : 'travels · trip'} title={page.title.toLowerCase()}>
      <section className="grid gap-8 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">
            {spanLabel(page.from, page.to)} · {page.region}, {page.country}
          </p>
          <p className="mt-4 max-w-2xl text-lg font-light leading-8 text-white/80">{page.summary}</p>
          {page.status === 'draft' && (
            <p className="mt-4 font-mono text-[8px] uppercase tracking-[0.16em] text-white/25">draft · from photo dates and places</p>
          )}
        </div>
        <div className="space-y-4 lg:col-span-4 lg:col-start-9">
          {page.kind === 'trip' && page.activities.length > 0 && (
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {page.activities.map((a) => (
                <li key={a} className="border border-white/12 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-white/55">
                  {a}
                </li>
              ))}
            </ul>
          )}
          {page.kind === 'trip' && (
            <ul className="m-0 list-none space-y-2 p-0">
              {page.stops.map((s) => (
                <li key={s.name} className="text-sm text-white/60">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-cyan" aria-hidden="true" />
                  {s.name}
                  {s.note && <span className="block pl-4 text-xs text-white/35">{s.note}</span>}
                </li>
              ))}
            </ul>
          )}
          {page.kind === 'trip' && page.marine && (
            <Link href={`/photography/marine#${page.id}`} className="inline-block font-mono text-[9px] uppercase tracking-[0.16em] text-cyan/70 hover:text-cyan">
              the marine journal from this trip →
            </Link>
          )}
        </div>
      </section>

      {page.kind === 'home' && page.journal && (
        <article aria-labelledby="journal-heading" className="border-t border-white/8 py-14">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-amber/60">journal</p>
          <h2 id="journal-heading" className="mt-3 max-w-2xl text-3xl font-light tracking-tight text-white">
            {page.journal.title}
          </h2>
          <div className="mt-8 max-w-2xl space-y-5 text-[15px] leading-8 text-white/70">
            {page.journal.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </article>
      )}

      {page.kind === 'trip' && page.timeline.length > 0 && (
        <section aria-labelledby="timeline-heading" className="border-t border-white/8 py-14">
          <h2 id="timeline-heading" className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
            timeline
          </h2>
          <ol className="m-0 mt-6 list-none border-l border-white/10 p-0">
            {page.timeline.map((e) => (
              <li key={e.date + e.title} className="relative pb-7 pl-6 last:pb-0">
                <span className="absolute -left-[4px] top-2 h-2 w-2 rounded-full bg-cyan" aria-hidden="true" />
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                  {e.to ? spanLabel(e.date, e.to) : dayMonthYear(e.date)}
                </p>
                <p className="mt-1 text-lg font-light text-white">
                  {e.href ? (
                    <Link href={e.href} className="transition hover:text-cyan">
                      {e.title} →
                    </Link>
                  ) : (
                    e.title
                  )}
                </p>
                {e.text && <p className="mt-1 max-w-2xl text-sm leading-6 text-white/50">{e.text}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <Gallery page={page} animals={animals} />
      <Animals animals={animals} />
      <Live shows={shows} />

      {days.length > 0 && (
        <section aria-labelledby="days-heading" className="border-t border-white/8 py-14">
          <h2 id="days-heading" className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
            days out
          </h2>
          <ul className="m-0 mt-6 list-none space-y-5 p-0">
            {days.map((d) => (
              <li key={d.id} id={`day-${d.id}`} className="scroll-mt-24">
                <p className="text-lg font-light text-white">
                  <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full border-2 border-white/80" aria-hidden="true" />
                  {d.title}
                </p>
                <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/30">
                  {d.dates.map((x) => monthYear(x)).join(' · ')}
                </p>
                {d.note && <p className="mt-1 text-sm text-white/45">{d.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="More travels" className="mb-10 flex flex-wrap justify-between gap-4 border-t border-white/8 pt-8 font-mono text-[9px] uppercase tracking-[0.16em]">
        <Link href="/travel" className="text-white/45 hover:text-cyan">
          ← all travels
        </Link>
        <span className="flex gap-6">
          {prev && (
            <Link href={`/travel/${prev.id}`} className="text-white/45 hover:text-cyan">
              ← {prev.title}
            </Link>
          )}
          {next && (
            <Link href={`/travel/${next.id}`} className="text-white/45 hover:text-cyan">
              {next.title} →
            </Link>
          )}
        </span>
      </nav>
    </ComicSectionLayout>
  );
}
