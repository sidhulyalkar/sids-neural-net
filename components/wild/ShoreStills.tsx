import Link from 'next/link';
import { monthYear, shoreStills, type WildAnimal } from '@/src/data/wildAnimals';
import { WildOpen, WildViewer } from './WildViewer';
import { confidenceLabel, isTaxonItalic, viewerList } from './items';

const pad = (n: number) => String(n).padStart(2, '0');

function Name({ animal, size }: { animal: WildAnimal; size: 'lg' | 'sm' }) {
  const tag = confidenceLabel[animal.confidence];
  return (
    <>
      <p className={size === 'lg' ? 'text-xl font-light tracking-tight text-white' : 'text-[15px] font-light text-white'}>
        {animal.commonName}
      </p>
      <p className={`mt-0.5 text-xs text-white/35 ${isTaxonItalic(animal.scientificName) ? 'italic' : ''}`}>
        {animal.scientificName}
        {tag && <span className="ml-2 font-mono text-[8px] not-italic uppercase tracking-[0.16em] text-white/25">{tag}</span>}
      </p>
      <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white/30">
        {[animal.place, monthYear(animal.photos[0].date)].filter(Boolean).join(' · ')}
      </p>
    </>
  );
}

/**
 * Tide pools and shore: Sid's still photos from low tide and the coast, in three tiers he chose
 * (picks, supporting shots, honourable mentions). Wild animals only. Data: src/data/wildAnimals.ts.
 */
export function ShoreStills() {
  const picks = shoreStills('pick');
  const support = shoreStills('support');
  const mentions = shoreStills('mention');
  const { items, indexOf } = viewerList([...picks, ...support, ...mentions]);

  return (
    <WildViewer items={items}>
      <section id="tide-pools" aria-labelledby="tide-pools-heading" className="scroll-mt-24 border-t border-white/8 py-16 sm:py-24">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">stills · low tide and the coast</p>
            <h2 id="tide-pools-heading" className="mt-3 text-3xl font-light tracking-tight text-white sm:text-4xl">
              Tide pools &amp; shore
            </h2>
          </div>
          <p className="max-w-xl self-end border-l border-cyan/25 pl-5 text-sm leading-7 text-text-secondary lg:col-span-5">
            What turns up when the tide goes out: anemones, nudibranchs, sea stars and a rare octopus, all photographed
            where I found them.
          </p>
        </div>

        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((animal, i) => {
            const photo = animal.photos[0];
            return (
              <figure key={animal.id} className="m-0">
                <WildOpen index={indexOf(animal, photo)} label={`${animal.commonName}: open photo`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumb}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-100"
                  />
                </WildOpen>
                <figcaption className="mt-4">
                  <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-cyan/50">{pad(i + 1)} · pick</p>
                  <div className="mt-2">
                    <Name animal={animal} size="lg" />
                  </div>
                  {animal.note && <p className="mt-3 text-sm leading-6 text-white/50">{animal.note}</p>}
                </figcaption>
              </figure>
            );
          })}
        </div>

        <h3 className="mt-20 border-b border-white/8 pb-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
          also from the shore
        </h3>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
          {support.map((animal) => {
            const photo = animal.photos[0];
            return (
              <figure key={animal.id} className="m-0">
                <WildOpen index={indexOf(animal, photo)} label={`${animal.commonName}: open photo`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumb}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full object-cover opacity-85 transition duration-700 group-hover:opacity-100"
                  />
                </WildOpen>
                <figcaption className="mt-3">
                  <Name animal={animal} size="sm" />
                  {animal.note && <p className="mt-2 text-xs leading-5 text-white/40">{animal.note}</p>}
                </figcaption>
              </figure>
            );
          })}
        </div>

        <h3 className="mt-16 border-b border-white/8 pb-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
          honourable mentions
        </h3>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
          {mentions.map((animal) => {
            const photo = animal.photos[0];
            return (
              <figure key={animal.id} className="m-0">
                <WildOpen index={indexOf(animal, photo)} label={`${animal.commonName}: open photo`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.thumb}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover opacity-75 transition duration-700 group-hover:opacity-100"
                  />
                </WildOpen>
                <figcaption className="mt-3">
                  <Name animal={animal} size="sm" />
                  {animal.note && <p className="mt-2 text-xs leading-5 text-white/40">{animal.note}</p>}
                </figcaption>
              </figure>
            );
          })}
        </div>

        <p className="mt-12 font-mono text-[9px] uppercase tracking-[0.16em]">
          <Link href="/photography/wild" className="text-white/45 transition hover:text-cyan">
            every animal I have met in the wild →
          </Link>
        </p>
      </section>
    </WildViewer>
  );
}
