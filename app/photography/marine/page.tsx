import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ClipGrid } from '@/components/marine/ClipGrid';
import { HighlightReel } from '@/components/marine/HighlightReel';
import { MarineClip } from '@/components/marine/MarineClip';
import { MarineTheatre, Stars } from '@/components/marine/MarineTheatre';
import { MomentNotes } from '@/components/marine/MomentNotes';
import { ShoreStills } from '@/components/wild/ShoreStills';
import {
  bestOfEach,
  clipKey,
  encountered,
  localFacts,
  notYetShown,
  placesOf,
  playlist,
  tripFor,
  type MarineMedia,
  type MarineReelItem,
  type MarineSpecies,
} from '@/src/data/marineEncounters';

export const metadata: Metadata = {
  title: 'Marine Encounters',
  description:
    'First-hand footage and field notes on the marine animals I have met, from a blue whale off Los Cabos to rays, sharks and turtles on the reef.',
  alternates: { canonical: '/photography/marine' },
  openGraph: {
    title: 'Marine Encounters | Sids Neural Net',
    description: 'First-hand footage and field notes on the animals I have met in the ocean.',
    url: '/photography/marine',
    images: ['/marine/blue-whale.jpg'],
  },
};

const pad = (n: number) => String(n).padStart(2, '0');
// Genus and species names are italic; family and class names are not.
const isTaxonItalic = (name: string) => /^[A-Z][a-z]+( [a-z]+)?$/.test(name) && !/(idae|ii)$/.test(name);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "December 2024", or "December 2024 · December 2025" for an animal met on two trips. */
function whenMet(species: MarineSpecies, media: MarineMedia[]): string | undefined {
  if (species.encounter.when) return species.encounter.when;
  const months = [...new Set(media.map((m) => m.date?.slice(0, 7)).filter((d): d is string => !!d))].sort();
  return months.map((ym) => `${MONTHS[Number(ym.slice(5)) - 1]} ${ym.slice(0, 4)}`).join(' · ') || undefined;
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/35">{children}</p>;
}

function Plate({
  species,
  index,
  clips,
}: {
  species: MarineSpecies & { media: MarineMedia[] };
  index: number;
  clips: MarineReelItem[];
}) {
  const [lead, ...more] = clips;
  const tall = lead.aspectRatio.split('/').map(Number).reduce((w, h) => w / h) < 1;
  const where = placesOf(species, species.media).join(' · ');
  const local = localFacts(species, species.media);
  const card = species.fieldCard;
  const notes: [string, string | undefined][] = [
    ['how to recognise it', species.recognize],
    ['reading its behaviour', species.behaviour],
    ['life stage', species.lifeStage],
    ['eats', card?.eats],
    ['lives', card?.lives],
  ];

  return (
    <article id={species.id} aria-labelledby={`${species.id}-name`} className="scroll-mt-24 border-t border-white/8 py-16 sm:py-24">
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
        <div className={tall ? 'lg:col-span-5' : 'lg:col-span-7'}>
          <MarineClip
            media={lead}
            openKey={clipKey(lead)}
            label={`${species.commonName}, Sid's best clip`}
            showCaption={false}
            className={tall ? 'mx-auto max-w-[380px]' : ''}
          />
          <div className={`mt-3 flex flex-wrap items-start justify-between gap-3 ${tall ? 'mx-auto max-w-[380px]' : ''}`}>
            <MomentNotes media={lead} moment={lead.moment} compact />
            <Stars stars={lead.stars} best={lead.best} className="text-[10px]" />
          </div>
        </div>

        <div className={tall ? 'lg:col-span-7' : 'lg:col-span-5'}>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
            {pad(index + 1)} · {species.family}
          </p>
          <h2 id={`${species.id}-name`} className="mt-3 text-3xl font-light tracking-tight text-white sm:text-4xl">
            {species.commonName}
          </h2>
          <p className={`mt-1 text-sm text-white/35 ${isTaxonItalic(species.scientificName) ? 'italic' : ''}`}>
            {species.scientificName}
          </p>
          <p className="mt-4 font-mono text-[8px] uppercase leading-5 tracking-[0.16em] text-white/35">
            {[species.encounter.how, where, whenMet(species, species.media)].filter(Boolean).join(' · ')}
          </p>

          {(species.seen || lead.moment.meaning) && (
            <p className="mt-7 border-l border-cyan/30 pl-4 text-[15px] leading-7 text-text-secondary">
              {species.seen ?? lead.moment.meaning}
            </p>
          )}

          <ul className="m-0 mt-7 list-none space-y-3 p-0">
            {species.remarkable.slice(0, 3).map((fact) => (
              <li key={fact} className="flex gap-3 text-sm leading-6 text-white/55">
                <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-cyan/45" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>

          <details className="group mt-8 border-t border-white/8 pt-4">
            <summary className="flex cursor-pointer list-none items-center justify-between font-mono text-[8px] uppercase tracking-[0.2em] text-white/40 transition hover:text-cyan">
              field notes
              <span aria-hidden="true" className="text-white/30 transition group-open:rotate-45">
                +
              </span>
            </summary>
            <dl className="mt-5 space-y-4">
              {notes
                .filter((n): n is [string, string] => !!n[1])
                .map(([term, text]) => (
                  <div key={term}>
                    <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">{term}</dt>
                    <dd className="mt-1 text-sm leading-6 text-white/55">{text}</dd>
                  </div>
                ))}
              {species.remarkable.length > 3 && (
                <div>
                  <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">also remarkable</dt>
                  {species.remarkable.slice(3).map((fact) => (
                    <dd key={fact} className="mt-1 text-sm leading-6 text-white/55">
                      {fact}
                    </dd>
                  ))}
                </div>
              )}
              {local.map(({ trip, facts }) => (
                <div key={trip.id}>
                  <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">in {trip.short}</dt>
                  {facts.map((fact) => (
                    <dd key={fact} className="mt-1 text-sm leading-6 text-white/55">
                      {fact}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
          </details>

          {species.status && (
            <p className="mt-6 font-mono text-[8px] uppercase tracking-[0.18em] text-white/35">{species.status}</p>
          )}
        </div>
      </div>
      <ClipGrid items={more} name={species.commonName} />
    </article>
  );
}

export default function MarinePage() {
  const species = encountered();
  const unfilmed = notYetShown();
  const reel = bestOfEach();
  const everyClip = playlist();
  const places = new Set(everyClip.map((c) => tripFor(c.date)?.id ?? c.speciesId));

  return (
    <ComicSectionLayout eyebrow="visual cortex · ocean" title="marine encounters">
      <MarineTheatre items={everyClip}>
        <section className="relative -mx-4 sm:mx-0" aria-label="The best clip of each animal">
          <HighlightReel items={reel} />
        </section>

        <section className="mt-14 grid gap-10 sm:mt-20 lg:grid-cols-12">
          <div className="max-w-2xl border-l border-cyan/25 pl-5 lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">field notes · first-hand footage</p>
            <p className="mt-3 text-sm leading-7 text-text-secondary">
              The animals I have met in the water, each with my best footage of it and what I have learned about it:
              how to recognise it, what its behaviour in the moment means, and what makes it remarkable. Every clip is my
              own, filmed snorkeling or from a boat, and ranked by my own ratings. Klip, a video-understanding pipeline I
              built, found them in hours of footage.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-4 self-end lg:col-span-4 lg:col-start-9">
            {(
              [
                [pad(species.length), 'animals filmed'],
                [pad(everyClip.length), 'clips'],
                [pad(places.size), places.size === 1 ? 'place' : 'places'],
              ] as const
            ).map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-white/30">{label}</dt>
                <dd className="text-3xl font-extralight tracking-tight text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <nav aria-label="Animals on this page" className="mt-14 border-y border-white/8 py-4">
          <ol className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
            {species.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/55 transition hover:text-cyan"
                >
                  <span className="text-white/25">{pad(i + 1)}</span> {s.commonName}
                  <span className="ml-1.5 text-white/25">{s.media.length}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-4">
          {species.map((s, i) => (
            <Plate key={s.id} species={s} index={i} clips={everyClip.filter((c) => c.speciesId === s.id)} />
          ))}
        </div>

        <ShoreStills />

        {unfilmed.length > 0 && (
          <section aria-label="Also met" className="border-t border-white/8 py-10">
            <Label>also met · footage still in review</Label>
            <p className="mt-3 text-sm leading-7 text-white/45">{unfilmed.map((s) => s.commonName).join(' · ')}</p>
          </section>
        )}

        <section className="mb-10 border-t border-white/8 pt-10">
          <Label>how these clips were found</Label>
          <ol className="m-0 mt-6 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ['search', 'Every two seconds of footage is scored against each animal with an image–text model, so candidate moments surface without watching hours of video.'],
                ['verify', 'A local vision-language model checks each candidate: which animal, how many, how clearly.'],
                ['judge', 'I rate the candidates, tick what is really there and trim the exact start and end of each moment.'],
                ['cut', 'Kept moments are cut frame-accurately from the originals, with location data removed before anything is published.'],
              ] as const
            ).map(([step, text], i) => (
              <li key={step}>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  {pad(i + 1)} · {step}
                </p>
                <p className="mt-2 text-sm leading-6 text-white/45">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-5 font-mono text-[9px] uppercase tracking-[0.16em]">
            <Link href="/photography" className="text-white/45 transition hover:text-cyan">
              ← visual cortex
            </Link>
            <Link href="/photography/wild" className="text-white/45 transition hover:text-cyan">
              wild animals →
            </Link>
            <a href="https://github.com/sidhulyalkar/adventure-klip" className="text-white/45 transition hover:text-cyan">
              klip on github ↗
            </a>
          </div>
        </section>
      </MarineTheatre>
    </ComicSectionLayout>
  );
}
