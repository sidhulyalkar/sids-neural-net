import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { WildOpen, WildViewer } from '@/components/wild/WildViewer';
import { confidenceLabel, isTaxonItalic, viewerList } from '@/components/wild/items';
import { encountered, mediaFor } from '@/src/data/marineEncounters';
import { animalsIn, monthYear, wildAnimals, wildGroups, wildPhotoCount, type WildAnimal } from '@/src/data/wildAnimals';
import { storyFor } from '@/components/travel/places';
import { IlandLink } from '@/components/iland/IlandLink';

export const metadata: Metadata = {
  title: 'Wild Animals',
  description:
    'Every animal I have photographed in the wild: bears, elk and pikas, raptors and shorebirds, rainforest frogs, tide-pool nudibranchs and a blue whale.',
  alternates: { canonical: '/photography/wild' },
  openGraph: {
    title: 'Wild Animals | Sids Neural Net',
    description: 'Every animal I have photographed in the wild, identified and grouped.',
    url: '/photography/wild',
    images: ['/wild/american-pika-1.webp'],
  },
};

const pad = (n: number) => String(n).padStart(2, '0');

function Card({ animal, index }: { animal: WildAnimal; index: number }) {
  const photo = animal.photos[0];
  const tag = confidenceLabel[animal.confidence];
  const more = animal.photos.length - 1;
  const story = storyFor(photo.date);
  return (
    <figure id={animal.id} className="m-0 scroll-mt-24">
      <WildOpen index={index} label={`${animal.commonName}: open photo`}>
        <span className="relative block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.thumb}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] w-full object-cover opacity-85 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-100"
          />
          {more > 0 && (
            <span className="absolute bottom-2 right-2 bg-black/70 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-white/60">
              +{more}
            </span>
          )}
        </span>
      </WildOpen>
      <figcaption className="mt-3">
        <p className="text-[15px] font-light leading-snug text-white">{animal.commonName}</p>
        <p className={`mt-0.5 text-xs text-white/35 ${isTaxonItalic(animal.scientificName) ? 'italic' : ''}`}>
          {animal.scientificName}
        </p>
        <p className="mt-1.5 font-mono text-[8px] uppercase leading-4 tracking-[0.14em] text-white/30">
          {[animal.place, monthYear(photo.date), tag].filter(Boolean).join(' · ')}
        </p>
        {story && (
          <Link
            href={`/travel/${story.id}`}
            className="mt-1.5 mr-3 inline-block font-mono text-[8px] uppercase tracking-[0.14em] text-white/40 transition hover:text-cyan"
          >
            {story.title} →
          </Link>
        )}
        {animal.filmedAs && mediaFor(animal.filmedAs).length > 0 && (
          <Link
            href={`/photography/marine#${animal.filmedAs}`}
            className="mt-1.5 inline-block font-mono text-[8px] uppercase tracking-[0.14em] text-cyan/60 transition hover:text-cyan"
          >
            footage →
          </Link>
        )}
        <IlandLink kind="wild" id={animal.id} className="mt-1.5 ml-3" />
      </figcaption>
    </figure>
  );
}

export default function WildAnimalsPage() {
  const groups = wildGroups.map((g) => ({ ...g, animals: animalsIn(g.id) })).filter((g) => g.animals.length > 0);
  const ordered = groups.flatMap((g) => g.animals);
  const { items, indexOf } = viewerList(ordered);
  const shown = new Set(wildAnimals.flatMap((a) => [a.id, a.filmedAs]).filter(Boolean));
  // Animals in Sid's snorkeling and boat footage (marine encounters) that have no still here.
  const filmedOnly = encountered().filter((s) => !shown.has(s.id));

  return (
    <ComicSectionLayout eyebrow="visual cortex · field" title="wild animals">
      <WildViewer items={items}>
        <section className="grid gap-10 lg:grid-cols-12">
          <div className="max-w-2xl border-l border-cyan/25 pl-5 lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">field log · my own photos</p>
            <p className="mt-3 text-sm leading-7 text-text-secondary">
              Every animal I have photographed in the wild, from the high country to the low-tide line. Each is identified
              from the photo: where only the genus or family is certain, that is what is named, and a best guess at the
              species is marked <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">likely</span>.
              No pets, zoos or aquariums.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-4 self-end lg:col-span-4 lg:col-start-9">
            {(
              [
                [pad(wildAnimals.length), 'animals'],
                [pad(wildPhotoCount()), 'photos'],
                [pad(groups.length), 'groups'],
              ] as const
            ).map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">{label}</dt>
                <dd className="text-3xl font-extralight tracking-tight text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <nav aria-label="Groups on this page" className="mt-14 border-y border-white/8 py-4">
          <ol className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
            {groups.map((g, i) => (
              <li key={g.id}>
                <a
                  href={`#${g.id}`}
                  className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/55 transition hover:text-cyan"
                >
                  <span className="text-white/25">{pad(i + 1)}</span> {g.label}
                  <span className="ml-1.5 text-white/25">{g.animals.length}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {groups.map((g, i) => (
          <section key={g.id} id={g.id} aria-labelledby={`${g.id}-heading`} className="scroll-mt-24 border-b border-white/8 py-14 sm:py-20">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
                  {pad(i + 1)} · {g.animals.length} animals
                </p>
                <h2 id={`${g.id}-heading`} className="mt-2 text-3xl font-light tracking-tight text-white">
                  {g.label}
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-white/40">{g.blurb}</p>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
              {g.animals.map((animal) => (
                <Card key={animal.id} animal={animal} index={indexOf(animal, animal.photos[0])} />
              ))}
            </div>
            {g.id === 'ocean' && (
              <div className="mt-12 flex flex-wrap items-baseline gap-x-6 gap-y-3 border-t border-white/8 pt-6">
                {filmedOnly.length > 0 && (
                  <p className="text-sm leading-7 text-white/45">
                    <span className="mr-3 font-mono text-[8px] uppercase tracking-[0.2em] text-white/30">filmed underwater</span>
                    {filmedOnly.map((s, n) => (
                      <span key={s.id}>
                        {n > 0 && <span className="text-white/20"> · </span>}
                        <Link href={`/photography/marine#${s.id}`} className="transition hover:text-cyan">
                          {s.commonName}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
                <Link
                  href="/photography/marine#tide-pools"
                  className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45 transition hover:text-cyan"
                >
                  tide pools, with field notes →
                </Link>
              </div>
            )}
          </section>
        ))}

        <section className="mb-10 pt-10">
          <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/35">how this log was made</p>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-white/45">
            My photo library was searched for wildlife, animal groups and about ninety individual species. Every result,
            more than two thousand photos, was then reviewed by eye. Pets, zoo and aquarium animals, and false matches (a
            husky is not a wolf) were dropped. Where each photo was taken checked several identifications: a bright green
            iguana in Baja is a young Cape spiny-tail, not a green iguana. The clearest photo of each animal leads. Places
            are given only as regions, and published copies carry no location data.
          </p>
          <div className="mt-8 flex flex-wrap gap-5 font-mono text-[9px] uppercase tracking-[0.16em]">
            <Link href="/photography" className="text-white/45 transition hover:text-cyan">
              ← visual cortex
            </Link>
            <Link href="/photography/marine" className="text-white/45 transition hover:text-cyan">
              marine encounters →
            </Link>
          </div>
        </section>
      </WildViewer>
    </ComicSectionLayout>
  );
}
