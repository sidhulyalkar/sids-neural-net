import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { Encounters } from '@/components/marine/Encounters';
import { FieldCard } from '@/components/marine/FieldCard';
import { HighlightReel } from '@/components/marine/HighlightReel';
import { Logbook } from '@/components/marine/Logbook';
import { NameThatAnimal, type QuizCard } from '@/components/marine/NameThatAnimal';
import { RayGuide } from '@/components/marine/RayGuide';
import { MarineTheatre, Stars, type TheatreNotes } from '@/components/marine/MarineTheatre';
import { MarineClip } from '@/components/marine/MarineClip';
import { MomentNotes } from '@/components/marine/MomentNotes';
import { PhotoStrip } from '@/components/marine/PhotoStrip';
import { ScaleDrawing } from '@/components/marine/ScaleDrawing';
import { StickyBoard, StickyNote, StickyNotes } from '@/components/marine/StickyNotes';
import {
  bestOfEach,
  encountered,
  localFacts,
  placesOf,
  playlist,
  marineSpecies,
  notYetShown,
  type MarineMedia,
  type MarinePhoto,
  type MarineReelItem,
  type MarineSpecies,
} from '@/src/data/marineEncounters';

export const metadata: Metadata = {
  title: 'Marine Encounters',
  description:
    'Field notes on the marine animals I have met first-hand, from a blue whale off Los Cabos to rays, sharks and turtles on the reef.',
  alternates: { canonical: '/photography/marine' },
  openGraph: {
    title: 'Marine Encounters | Sids Neural Net',
    description: 'First-hand footage and field notes on the animals I have met in the ocean.',
    url: '/photography/marine',
    images: ['/marine/blue-whale.jpg'],
  },
};

type Species = MarineSpecies & { media: MarineMedia[]; photos: MarinePhoto[] };

const pad = (n: number) => String(n).padStart(2, '0');
// Genus and species names are italic; family and class names are not.
const isTaxonItalic = (name: string) => /^[A-Z][a-z]+( [a-z]+)?$/.test(name) && !/(idae|ii)$/.test(name);

function FieldNote({ species }: { species: MarineSpecies }) {
  return (
    <article id={species.id} className="relative scroll-mt-24 border border-white/8 bg-black/25 p-5 pt-7">
      {species.stickies?.[0] && (
        <ul aria-label="Note at a glance" className="absolute -right-3 -top-6 z-10 m-0 p-0">
          <StickyNote note={species.stickies[0]} index={1} size="small" />
        </ul>
      )}
      <p className="pr-40 font-mono text-[8px] uppercase tracking-[0.18em] text-cyan/50">{species.family}</p>
      <h3 className="mt-2 pr-40 text-xl font-light tracking-tight text-white">{species.commonName}</h3>
      <p className={`text-xs text-white/35 ${isTaxonItalic(species.scientificName) ? 'italic' : ''}`}>
        {species.scientificName}
      </p>
      <p className="mt-4 text-sm leading-6 text-white/55">{species.recognize}</p>
      <details className="group mt-4">
        <summary className="cursor-pointer list-none font-mono text-[8px] uppercase tracking-[0.16em] text-white/40 transition hover:text-cyan">
          <span className="group-open:hidden">more notes +</span>
          <span className="hidden group-open:inline">fewer notes −</span>
        </summary>
        {species.fieldCard && <FieldCard card={species.fieldCard} compact />}
        <dl className="mt-5 space-y-3">
          {(
            [
              ['life stage', species.lifeStage],
              ['reading its behaviour', species.behaviour],
            ] as const
          ).map(([term, text]) => (
            <div key={term}>
              <dt className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/30">{term}</dt>
              <dd className="mt-1 text-sm leading-6 text-white/50">{text}</dd>
            </div>
          ))}
        </dl>
        {species.stickies && species.stickies.length > 1 && (
          <StickyNotes notes={species.stickies.slice(1)} className="mb-3 mt-6 pl-1" />
        )}
        <ul className="mt-3 space-y-2">
          {species.remarkable.map((fact) => (
            <li key={fact} className="flex gap-3 text-sm leading-6 text-white/50">
              <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-cyan/40" />
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}

function photoStrip(species: Species, narrow: boolean) {
  if (!species.photos.length) return null;
  const pinned = species.photos.some((p) => p.pins?.length);
  return (
    <div className={narrow ? 'mt-10' : 'mt-12 sm:mt-14'}>
      <PhotoStrip
        photos={species.photos}
        narrow={narrow}
        title={pinned ? 'What to look for, step by step' : 'Stills from my footage'}
      />
    </div>
  );
}

function Plate({ species, index, clips }: { species: Species; index: number; clips: MarineReelItem[] }) {
  const [lead, ...more] = clips;
  const tall =
    lead.aspectRatio
      .split('/')
      .map(Number)
      .reduce((w, h) => w / h) < 1;
  const flip = index % 2 === 1;
  const where = [placesOf(species, species.media).join(' · '), species.encounter.when].filter(Boolean).join(' · ');
  const local = localFacts(species, species.media);

  return (
    <article
      id={species.id}
      aria-labelledby={`${species.id}-name`}
      className="scroll-mt-24 border-t border-white/8 py-14 sm:py-20"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className={`${tall ? 'lg:col-span-4' : 'lg:col-span-7'} ${flip ? 'lg:order-2' : ''}`}>
          <MarineClip
            media={lead}
            label={`${species.commonName}, ${lead.caption ?? 'footage'}`}
            className={tall ? 'mx-auto max-w-[360px]' : ''}
          />
          <div className={tall ? 'mx-auto max-w-[360px]' : ''}>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              <Stars stars={lead.stars} best={lead.best} className="text-xs" />
              {lead.sequence && (
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/40">
                  + full sequence in the viewer
                </span>
              )}
            </div>
            <MomentNotes media={lead} moment={lead.moment} className="mt-3" />
          </div>
        </div>

        <div className={`${tall ? 'lg:col-span-8' : 'lg:col-span-5'} ${flip ? 'lg:order-1' : ''}`}>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">
            {pad(index + 1)} · {species.family}
          </p>
          <h2 id={`${species.id}-name`} className="mt-3 text-3xl font-light tracking-tight text-white sm:text-4xl">
            {species.commonName}
          </h2>
          <p className={`mt-1 text-sm text-white/40 ${isTaxonItalic(species.scientificName) ? 'italic' : ''}`}>
            {species.scientificName}
          </p>
          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
            {species.encounter.how}
            {where ? ` · ${where}` : ''}
          </p>

          {species.seen && (
            <p className="mt-6 border-l border-cyan/30 pl-4 text-[15px] leading-7 text-text-secondary">
              {species.seen}
            </p>
          )}
          {species.fieldCard && <FieldCard card={species.fieldCard} />}

          <dl className="mt-8 space-y-5">
            {(
              [
                ['how to recognise it', species.recognize],
                ['life stage', species.lifeStage],
                ['reading its behaviour', species.behaviour],
              ] as const
            ).map(([term, text]) => (
              <div key={term}>
                <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/35">{term}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-white/60">{text}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8">
            <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/35">what makes it remarkable</p>
            <ul className="mt-3 space-y-2.5">
              {species.remarkable.map((fact) => (
                <li key={fact} className="flex gap-3 text-sm leading-6 text-white/60">
                  <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-cyan/50" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          {species.status && (
            <p className="mt-7 inline-block border border-white/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-white/45">
              {species.status}
            </p>
          )}
        </div>
      </div>
      {photoStrip(species, false)}
      {local.map(({ trip, facts }) => (
        <aside key={trip.id} className="mt-12 grid gap-4 border-y border-white/8 py-6 sm:grid-cols-12 sm:gap-8">
          <p className="font-mono text-[8px] uppercase leading-5 tracking-[0.18em] text-cyan/55 sm:col-span-3">
            where I met it
            <span className="block text-white/45">{trip.place}</span>
          </p>
          <ul className="m-0 list-none space-y-3 p-0 sm:col-span-9">
            {facts.map((fact) => (
              <li key={fact} className="text-sm leading-6 text-white/60">
                {fact}
              </li>
            ))}
          </ul>
        </aside>
      ))}
      <Encounters items={more} name={species.commonName} />
      {species.stickies && <StickyBoard notes={species.stickies} className="mt-12 sm:mt-14" />}
    </article>
  );
}

export default function MarinePage() {
  const species = encountered();
  const notesOnly = notYetShown();
  const filmed = new Set(species.map((s) => s.id));
  const reel = bestOfEach();
  const everyClip = playlist();
  // The game needs at least three animals with pictures to choose between.
  const quiz: QuizCard[] = species.filter((s) => s.id !== 'other_animal').flatMap((s) =>
    [...s.photos.map((p) => p.src), ...s.media.map((m) => m.poster)].slice(0, 3).map((image) => ({
      image,
      speciesId: s.id,
      name: s.commonName,
      tip: s.stickies?.find((n) => n.tone === 'look')?.text,
    })),
  );
  const quizNames = Object.fromEntries(species.map((s) => [s.id, s.commonName]));
  // interleave animals so the same one never comes twice in a row
  const quizCards = quiz
    .map((card, i) => ({ card, key: quiz.slice(0, i).filter((c) => c.speciesId === card.speciesId).length }))
    .sort((a, b) => a.key - b.key)
    .map(({ card }) => card);
  const notes: TheatreNotes = Object.fromEntries(
    species.map((s) => [s.id, { fieldCard: s.fieldCard, sticky: s.stickies?.find((n) => n.tone === 'look') }]),
  );

  return (
    <ComicSectionLayout eyebrow="visual cortex · ocean" title="marine encounters">
      <MarineTheatre items={everyClip} notes={notes}>
        <section className="relative -mx-4 mt-8 sm:mx-0" aria-label="The best clip of each animal">
          <HighlightReel items={reel} />
        </section>

        <section className="mt-12 grid gap-10 sm:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">field notes</p>
            <h2 className="mt-3 text-2xl font-light leading-snug tracking-tight text-white sm:text-3xl">
              The animals I have been lucky enough to meet in the water, and what I have learned about them.
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-text-secondary">
              Every clip here is my own footage, from a boat or with a camera in hand while snorkeling. For each animal
              I wrote down how to recognise it, what its behaviour in the moment means, what stage of life it might be
              at, and what makes it remarkable. The clips themselves were found by Klip, a video-understanding pipeline
              I built to search hours of footage for the moments worth keeping.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-4 self-end border-l border-white/8 pl-6 lg:col-span-3 lg:col-start-10">
            {(
              [
                [pad(species.length), 'filmed animal groups'],
                [pad(species.reduce((n, s) => n + s.media.length, 0)), 'clips'],
              ] as const
            ).map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-white/35">{label}</dt>
                <dd className="text-3xl font-extralight tracking-tight text-white">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <nav aria-label="Animals on this page" className="mt-12 flex flex-wrap gap-2">
          {[...species, ...notesOnly].map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition hover:border-cyan/40 hover:text-cyan ${
                filmed.has(s.id) ? 'border-white/15 text-white/65' : 'border-white/8 text-white/35'
              }`}
            >
              <span className="text-white/25">{pad(i + 1)}</span> {s.commonName}
              {filmed.has(s.id) && (
                <span
                  aria-label="on film"
                  className="ml-2 inline-block h-1 w-1 translate-y-[-2px] rounded-full bg-cyan/70"
                />
              )}
            </a>
          ))}
        </nav>

        <div className="mt-10">
          {species.map((s, i) => (
            <Plate key={s.id} species={s} index={i} clips={everyClip.filter((c) => c.speciesId === s.id)} />
          ))}
        </div>

        {Object.keys(quizNames).length >= 3 && <NameThatAnimal cards={quizCards} names={quizNames} />}

        <RayGuide best={reel} />

        <Logbook items={everyClip} />

        {notesOnly.length > 0 && (
          <section className="border-t border-white/8 py-14" aria-labelledby="also-met">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">also met on the reef</p>
            <h2 id="also-met" className="mt-3 text-2xl font-light tracking-tight text-white">
              Field notes, footage still in review
            </h2>
            <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {notesOnly.map((s) => (
                <FieldNote key={s.id} species={s} />
              ))}
            </div>
          </section>
        )}

        <section className="border-t border-white/8 py-14" aria-labelledby="scale">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">scale</p>
          <h2 id="scale" className="mt-3 text-2xl font-light tracking-tight text-white">
            Every animal here, against a snorkeler
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45">
            Typical adult sizes, not the individuals in the clips. Underwater, without something of known size nearby,
            almost everything looks closer and smaller than it is.
          </p>
          <ScaleDrawing species={[...species, ...notesOnly]} filmed={filmed} />
        </section>

        <section className="mb-10 border-t border-white/8 pt-10">
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-cyan/55">how these clips were found</p>
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                [
                  'search',
                  'Every two seconds of footage is scored against each animal with an image–text model, so candidate moments surface without anyone watching hours of video.',
                ],
                [
                  'verify',
                  'A local vision-language model checks each candidate frame by frame: which animal, how many, how clearly.',
                ],
                [
                  'judge',
                  'I rate the candidates, tick what is really there and mark the exact start and end of the best moment.',
                ],
                [
                  'cut',
                  'The kept moments are cut frame-accurately from the originals, with location metadata removed before anything is published.',
                ],
              ] as const
            ).map(([step, text], i) => (
              <li key={step}>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
                  {pad(i + 1)} · {step}
                </p>
                <p className="mt-2 text-sm leading-6 text-white/50">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-5 font-mono text-[9px] uppercase tracking-[0.16em]">
            <Link href="/photography" className="text-white/45 transition hover:text-cyan">
              ← visual cortex
            </Link>
            <a
              href="https://github.com/sidhulyalkar/adventure-klip"
              className="text-white/45 transition hover:text-cyan"
            >
              klip on github ↗
            </a>
          </div>
        </section>
      </MarineTheatre>
    </ComicSectionLayout>
  );
}
