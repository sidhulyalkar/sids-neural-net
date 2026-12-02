import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ClipGrid } from '@/components/marine/ClipGrid';
import { HighlightReel } from '@/components/marine/HighlightReel';
import { MarineClip } from '@/components/marine/MarineClip';
import { MarineTheatre } from '@/components/marine/MarineTheatre';
import {
  bestOfEach,
  clipKey,
  earthUrl,
  journal,
  journalClips,
  notYetShown,
  type Chapter,
  type JournalEntry,
  type Trip,
} from '@/src/data/marineEncounters';

export const metadata: Metadata = {
  title: 'Marine Encounters',
  description:
    'A journal of the animals I have met in the ocean, from a blue whale off Los Cabos to manta rays, blacktip reef sharks and hawksbill turtles in French Polynesia.',
  alternates: { canonical: '/photography/marine' },
  openGraph: {
    title: 'Marine Encounters | Sids Neural Net',
    description: 'A journal of the animals I have met in the ocean, in my own footage.',
    url: '/photography/marine',
    images: ['/marine/blue-whale.jpg'],
  },
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (date: string) => Number(date.slice(8));
const month = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
const short = (date: string) => `${day(date)} ${MONTHS[Number(date.slice(5, 7)) - 1].slice(0, 3)}`;
// Genus and species names are italic; family and class names are not.
const italic = (name: string) => /^[A-Z][a-z]+( [a-z]+)?$/.test(name) && !/(idae|ii)$/.test(name);
const label = 'font-mono text-[8px] uppercase tracking-[0.2em] text-white/35';
const link = 'transition hover:text-cyan';

function Places({ trip }: { trip: Trip }) {
  return (
    <>
      {trip.places.map((p, i) => (
        <span key={p.name}>
          {i > 0 && ' · '}
          <a href={earthUrl(p)} target="_blank" rel="noreferrer" className={link} title={`${p.name} in Google Earth`}>
            {p.name} ↗
          </a>
        </span>
      ))}
    </>
  );
}

function Entry({ entry, firstMet }: { entry: JournalEntry; firstMet?: Chapter }) {
  const { species, clips, first, seen, local, trip } = entry;
  const [lead, ...more] = clips;
  const tall = lead.aspectRatio.split('/').map(Number).reduce((w, h) => w / h) < 1;
  const source = species.sources?.[0];
  const notes: [string, string | undefined][] = [
    ['reading its behaviour', species.behaviour],
    ['growing up', species.lifeStage],
    ['eats', species.fieldCard?.eats],
    ['lives', species.fieldCard?.lives],
    ['status', species.status ?? species.fieldCard?.status],
  ];

  return (
    <article
      id={entry.anchor}
      aria-labelledby={`${entry.anchor}-name`}
      className="grid scroll-mt-24 gap-6 border-t border-white/8 py-14 first-of-type:border-t-0 sm:py-20 lg:grid-cols-12 lg:gap-10"
    >
      <header className="self-start lg:sticky lg:top-24 lg:col-span-3">
        <time dateTime={entry.date} className="block text-5xl font-extralight leading-none tracking-tight text-white/90">
          {day(entry.date)}
        </time>
        <p className={`mt-2 ${label}`}>{month(entry.date)}</p>
        <h3 id={`${entry.anchor}-name`} className="mt-6 text-3xl font-light tracking-tight text-white">
          {species.commonName}
        </h3>
        <p className={`mt-1 text-sm text-white/40 ${italic(species.scientificName) ? 'italic' : ''}`}>
          {source ? (
            <a href={source.href} target="_blank" rel="noreferrer" className={link}>
              {species.scientificName}
            </a>
          ) : (
            species.scientificName
          )}
        </p>
        {!first && firstMet && (
          <a href={`#${species.id}`} className={`mt-4 inline-block ${label} ${link}`}>
            first met in {firstMet.trip.region} ↑
          </a>
        )}
      </header>

      <div className="min-w-0 lg:col-span-9">
        <MarineClip
          media={lead}
          openKey={clipKey(lead)}
          label={`${species.commonName}, ${short(lead.date!)}`}
          showCaption={false}
          className={tall ? 'max-w-[380px]' : ''}
        />

        {seen && (
          <p className="mt-6 max-w-2xl border-l border-cyan/30 pl-4 text-[15px] leading-7 text-text-secondary">{seen}</p>
        )}

        {first && (
          <dl className="mt-10 grid max-w-3xl gap-x-10 gap-y-7 sm:grid-cols-2">
            {species.remarkable.slice(0, 4).map((fact, i) => (
              <div key={fact}>
                <dt className="text-[15px] leading-6 text-white/85">{species.asks?.[i] ?? 'Did you know?'}</dt>
                <dd className="m-0 mt-1.5 text-sm leading-6 text-white/50">{fact}</dd>
              </div>
            ))}
          </dl>
        )}

        {first && (
          <p className="mt-9 max-w-2xl text-sm leading-6 text-white/55">
            <span className={`mr-2 ${label}`}>how to spot one</span>
            {species.recognize}
          </p>
        )}

        {local.length > 0 && (
          <div className="mt-8 max-w-2xl">
            <p className={label}>only here · {trip.short}</p>
            {local.map((fact) => (
              <p key={fact} className="mt-2 text-sm leading-6 text-white/55">
                {fact}
              </p>
            ))}
          </div>
        )}

        {first && (
          <details className="group mt-8 max-w-2xl border-t border-white/8 pt-4">
            <summary className={`flex cursor-pointer list-none items-center justify-between ${label} ${link}`}>
              more notes
              <span aria-hidden="true" className="transition group-open:rotate-45">
                +
              </span>
            </summary>
            <dl className="mt-5 space-y-4">
              {notes
                .filter((n): n is [string, string] => !!n[1])
                .map(([term, text]) => (
                  <div key={term}>
                    <dt className={label}>{term}</dt>
                    <dd className="m-0 mt-1 text-sm leading-6 text-white/55">{text}</dd>
                  </div>
                ))}
              {species.remarkable.slice(4).map((fact) => (
                <div key={fact}>
                  <dt className={label}>also</dt>
                  <dd className="m-0 mt-1 text-sm leading-6 text-white/55">{fact}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}

        {first && !!species.sources?.length && (
          <p className={`mt-6 ${label}`}>
            check the facts:{' '}
            {species.sources.map((s, i) => (
              <span key={s.href}>
                {i > 0 && ' · '}
                <a href={s.href} target="_blank" rel="noreferrer" className={`text-white/50 ${link}`}>
                  {s.label} ↗
                </a>
              </span>
            ))}
          </p>
        )}

        <ClipGrid items={more} name={species.commonName} />
      </div>
    </article>
  );
}

export default function MarinePage() {
  const chapters = journal();
  const unfilmed = notYetShown();
  const firstChapter = (id: string) => chapters.find((c) => c.entries.some((e) => e.first && e.species.id === id));

  return (
    <ComicSectionLayout eyebrow="visual cortex · ocean" title="marine encounters">
      <MarineTheatre items={journalClips()}>
        <section className="relative -mx-4 sm:mx-0" aria-label="The best clip of each animal">
          <HighlightReel items={bestOfEach()} />
        </section>

        <section className="mt-14 grid gap-12 sm:mt-20 lg:grid-cols-12">
          <p className="max-w-xl text-[15px] leading-7 text-text-secondary lg:col-span-5">
            A log of the animals I have met in the water, in the order I met them. Every clip is my own; the places
            open in Google Earth, and the facts link to where they come from.
          </p>
          <nav aria-label="Contents" className="grid gap-8 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {chapters.map((c, i) => (
              <div key={c.trip.id}>
                <a href={`#${c.trip.id}`} className={`${label} ${link}`}>
                  {ROMAN[i]} · {c.trip.region}
                </a>
                <ol className="m-0 mt-3 list-none space-y-1.5 p-0">
                  {c.entries.map((e) => (
                    <li key={e.anchor}>
                      <a href={`#${e.anchor}`} className={`flex gap-3 text-sm text-white/60 ${link}`}>
                        <span className="w-12 shrink-0 font-mono text-[10px] leading-5 text-white/30">{short(e.date)}</span>
                        {e.species.commonName}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </nav>
        </section>

        {chapters.map((c, i) => (
          <section key={c.trip.id} id={c.trip.id} aria-labelledby={`${c.trip.id}-title`} className="mt-24 scroll-mt-24">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-b border-white/15 pb-5">
              <span className="font-mono text-[10px] tracking-[0.2em] text-cyan/70">{ROMAN[i]}</span>
              <h2 id={`${c.trip.id}-title`} className="text-4xl font-extralight tracking-tight text-white sm:text-5xl">
                {c.trip.region}
              </h2>
              <p className="w-full font-mono text-[9px] uppercase tracking-[0.18em] text-white/45 sm:ml-auto sm:w-auto">
                <Places trip={c.trip} /> · {month(c.trip.from)}
              </p>
            </div>
            {c.entries.map((e) => (
              <Entry key={e.anchor} entry={e} firstMet={e.first ? undefined : firstChapter(e.species.id)} />
            ))}
          </section>
        ))}

        {unfilmed.length > 0 && (
          <section aria-label="Also met" className="mt-16 border-t border-white/8 py-10">
            <p className={label}>also met · footage still in review</p>
            <p className="mt-3 text-sm leading-7 text-white/45">{unfilmed.map((s) => s.commonName).join(' · ')}</p>
          </section>
        )}

        <footer className="mb-10 mt-16 border-t border-white/8 pt-10">
          <p className="max-w-2xl text-sm leading-7 text-white/40">
            Found in hours of my own footage by{' '}
            <a href="https://github.com/sidhulyalkar/adventure-klip" className={`text-white/60 ${link}`}>
              Klip
            </a>
            , a video-understanding pipeline I built, then chosen and trimmed by me. Natural history from FishBase, GBIF,
            OBIS, NOAA Fisheries and the Manta Trust.
          </p>
          <div className="mt-8 flex flex-wrap gap-5 font-mono text-[9px] uppercase tracking-[0.16em]">
            <Link href="/photography" className={`text-white/45 ${link}`}>
              ← visual cortex
            </Link>
          </div>
        </footer>
      </MarineTheatre>
    </ComicSectionLayout>
  );
}
