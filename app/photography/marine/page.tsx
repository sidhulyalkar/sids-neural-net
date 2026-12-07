import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ClipGrid } from '@/components/marine/ClipGrid';
import { HighlightReel } from '@/components/marine/HighlightReel';
import { MarineClip } from '@/components/marine/MarineClip';
import { MarineTheatre } from '@/components/marine/MarineTheatre';
import { ShoreStills } from '@/components/wild/ShoreStills';
import {
  bestOfEach,
  clipKey,
  earthUrl,
  journal,
  notYetShown,
  type Chapter,
  type JournalEntry,
  type Leg,
} from '@/src/data/marineEncounters';
import { captions, interludes, legNotes, type Note, type Source } from '@/src/data/marineJournal';

export const metadata: Metadata = {
  title: 'Marine Encounters',
  description:
    'A journal of the animals I have met in the ocean: blacktip reef sharks and stingrays on a Mo’orea sandbar, manta rays and a hawksbill in Bora Bora, and a blue whale off Los Cabos.',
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
const short = (date: string) => `${Number(date.slice(8))} ${MONTHS[Number(date.slice(5, 7)) - 1].slice(0, 3)}`;
const month = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
// Genus and species names are italic; family and class names are not.
const italic = (name: string) => /^[A-Z][a-z]+( [a-z]+)?$/.test(name) && !/(idae|ii)$/.test(name);
const label = 'font-mono text-[8px] uppercase tracking-[0.2em] text-white/35';
const link = 'transition hover:text-cyan';

function Earth({ leg, className = '' }: { leg: Leg; className?: string }) {
  return (
    <a href={earthUrl(leg)} target="_blank" rel="noreferrer" className={`${link} ${className}`} title={`${leg.name} in Google Earth`}>
      {leg.name} ↗
    </a>
  );
}

function Sources({ sources, lead = 'read more' }: { sources?: Source[]; lead?: string }) {
  if (!sources?.length) return null;
  return (
    <p className={`mt-5 leading-5 ${label}`}>
      {lead}:{' '}
      {sources.map((s, i) => (
        <span key={s.href}>
          {i > 0 && ' · '}
          <a href={s.href} target="_blank" rel="noreferrer" className={`text-white/50 ${link}`}>
            {s.label} ↗
          </a>
        </span>
      ))}
    </p>
  );
}

/** A collapsible note in the journal's voice: the island notes and the "more" under each caption. */
function More({ summary, children }: { summary: string; children: React.ReactNode }) {
  return (
    <details className="group mt-4 max-w-2xl">
      <summary className={`inline-flex cursor-pointer list-none items-center gap-2 ${label} ${link}`}>
        {summary}
        <span aria-hidden="true" className="transition group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-white/60">{children}</div>
    </details>
  );
}

function IslandNote({ note }: { note: Note }) {
  return (
    <More summary={note.title}>
      {note.body.map((p) => (
        <p key={p} className="m-0">
          {p}
        </p>
      ))}
      <Sources sources={note.sources} />
    </More>
  );
}

function Entry({ entry, firstMet }: { entry: JournalEntry; firstMet?: Chapter }) {
  const { species, clips, first, local, leg } = entry;
  const [lead, ...more] = clips;
  const tall = lead.aspectRatio.split('/').map(Number).reduce((w, h) => w / h) < 1;
  const words = captions[entry.anchor];
  const facts = first ? species.remarkable.slice(0, 4) : [];
  const notes: [string, string | undefined][] = first
    ? [
        ['how to spot one', species.recognize],
        ['reading its behaviour', species.behaviour],
        ['growing up', species.lifeStage],
        ['eats', species.fieldCard?.eats],
        ['status', species.status ?? species.fieldCard?.status],
      ]
    : [];

  return (
    <article
      id={entry.anchor}
      aria-labelledby={`${entry.anchor}-name`}
      className="grid scroll-mt-24 gap-5 py-14 sm:py-16 lg:grid-cols-12 lg:gap-10"
    >
      <header className="self-start lg:sticky lg:top-24 lg:col-span-3">
        <h4 id={`${entry.anchor}-name`} className="text-2xl font-light tracking-tight text-white sm:text-3xl">
          {species.commonName}
        </h4>
        <p className={`mt-1 text-sm text-white/40 ${italic(species.scientificName) ? 'italic' : ''}`}>
          {species.sources?.[0] ? (
            <a href={species.sources[0].href} target="_blank" rel="noreferrer" className={link}>
              {species.scientificName}
            </a>
          ) : (
            species.scientificName
          )}
        </p>
        <p className={`mt-3 ${label}`}>
          <time dateTime={entry.date}>{short(entry.date)}</time> · <Earth leg={leg} />
        </p>
        {!first && firstMet && (
          <a href={`#${species.id}`} className={`mt-2 inline-block ${label} ${link}`}>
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

        <p className="mt-5 max-w-2xl text-lg font-light leading-8 text-white/90">{words?.caption ?? entry.seen}</p>

        <More summary={first ? 'the story & fun facts' : 'the story'}>
          {words?.story?.map((p) => (
            <p key={p} className="m-0">
              {p}
            </p>
          ))}
          {facts.length > 0 && (
            <dl className="!mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {facts.map((fact, i) => (
                <div key={fact}>
                  <dt className="text-[15px] leading-6 text-white/85">{species.asks?.[i] ?? 'Did you know?'}</dt>
                  <dd className="m-0 mt-1 text-sm leading-6 text-white/50">{fact}</dd>
                </div>
              ))}
            </dl>
          )}
          {local.map((fact) => (
            <p key={fact} className="m-0 text-sm leading-6 text-white/55">
              <span className={`mr-2 ${label}`}>only here</span>
              {fact}
            </p>
          ))}
          {notes
            .filter((n): n is [string, string] => !!n[1])
            .map(([term, text]) => (
              <p key={term} className="m-0 text-sm leading-6 text-white/50">
                <span className={`mr-2 ${label}`}>{term}</span>
                {text}
              </p>
            ))}
          <Sources sources={[...(words?.sources ?? []), ...(first ? (species.sources ?? []) : [])]} lead="check the facts" />
        </More>

        <ClipGrid items={more} name={species.commonName} />
      </div>
    </article>
  );
}

function Interlude({ id }: { id: string }) {
  const it = interludes[id];
  if (!it) return null;
  return (
    <aside aria-label={it.title} className="my-6 border-y border-white/10 py-12 lg:grid lg:grid-cols-12 lg:gap-10">
      <p className={`lg:col-span-3 ${label} text-cyan/60`}>{it.title}</p>
      <div className="mt-4 lg:col-span-9 lg:mt-0">
        {!!it.photos?.length && (
          <div className="mb-8 flex flex-wrap items-end gap-4">
            {it.photos.map((p) => (
              <figure key={p.src} className="m-0" style={{ width: `min(100%, ${Math.round((280 * p.width) / p.height)}px)` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full opacity-90"
                />
                {p.caption && <figcaption className={`mt-2 normal-case ${label}`}>{p.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
        <p className="max-w-2xl text-lg font-light leading-8 text-white/90">{it.caption}</p>
        <More summary="what I learned">
          {it.body.map((p) => (
            <p key={p} className="m-0">
              {p}
            </p>
          ))}
          <Sources sources={it.sources} />
        </More>
      </div>
    </aside>
  );
}

export default function MarinePage() {
  const chapters = journal();
  const unfilmed = notYetShown();
  const firstChapter = (id: string) => chapters.find((c) => c.entries.some((e) => e.first && e.species.id === id));
  // The viewer steps through the journal in order; each entry's best clip carries its caption.
  const clips = chapters.flatMap((c) =>
    c.entries.flatMap((e) => e.clips.map((m, i) => (i === 0 && captions[e.anchor] ? { ...m, caption: captions[e.anchor].caption } : m))),
  );

  return (
    <ComicSectionLayout eyebrow="visual cortex · ocean" title="marine encounters">
      <MarineTheatre items={clips}>
        <section className="relative -mx-4 sm:mx-0" aria-label="The best clip of each animal">
          <HighlightReel items={bestOfEach()} />
        </section>

        <section className="mt-14 grid gap-12 sm:mt-20 lg:grid-cols-12">
          <p className="max-w-xl text-[15px] leading-7 text-text-secondary lg:col-span-5">
            Every animal I have met in the water and filmed myself, in the order I met them. Tap a place to fly there in
            Google Earth; open any caption for the story and what I looked up afterwards.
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
              <p className={`w-full sm:ml-auto sm:w-auto ${label}`}>{month(c.trip.from)}</p>
            </div>
            {c.legs
              .filter(({ leg, entries }) => entries.length > 0 || legNotes[leg.id] || interludes[leg.id])
              .map(({ leg, entries }) => (
                <div key={leg.id} id={leg.id} className="scroll-mt-24">
                  <div className="mt-12 lg:grid lg:grid-cols-12 lg:gap-10">
                    <h3 className="text-xl font-light tracking-tight text-white/80 lg:col-span-3">
                      <Earth leg={leg} />
                    </h3>
                    <div className="lg:col-span-9">{legNotes[leg.id] && <IslandNote note={legNotes[leg.id]} />}</div>
                  </div>
                  <div className="divide-y divide-white/8">
                    {entries.map((e) => (
                      <Entry key={e.anchor} entry={e} firstMet={e.first ? undefined : firstChapter(e.species.id)} />
                    ))}
                  </div>
                  <Interlude id={leg.id} />
                </div>
              ))}
          </section>
        ))}

        <ShoreStills />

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
            OBIS, NOAA Fisheries and the Manta Trust; geology and pearls from the papers linked in each note.
          </p>
          <div className="mt-8 flex flex-wrap gap-5 font-mono text-[9px] uppercase tracking-[0.16em]">
            <Link href="/photography" className={`text-white/45 ${link}`}>
              ← visual cortex
            </Link>
            <Link href="/photography/wild" className={`text-white/45 ${link}`}>
              wild animals →
            </Link>
          </div>
        </footer>
      </MarineTheatre>
    </ComicSectionLayout>
  );
}
