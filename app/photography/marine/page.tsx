import type { Metadata } from 'next';
import Link from 'next/link';
import { ComicSectionLayout } from '@/components/neural-atlas/ComicSectionLayout';
import { ClipGrid } from '@/components/marine/ClipGrid';
import { HighlightReel } from '@/components/marine/HighlightReel';
import { MarineClip } from '@/components/marine/MarineClip';
import { MarineTheatre } from '@/components/marine/MarineTheatre';
import { ShoreStills } from '@/components/wild/ShoreStills';
import { IlandLink } from '@/components/iland/IlandLink';
import {
  bestOfEach,
  clipKey,
  earthUrl,
  journal,
  notYetShown,
  type JournalEntry,
  type Leg,
} from '@/src/data/marineEncounters';
import {
  adventures,
  captions,
  legNotes,
  reefMoments,
  type Adventure,
  type Note,
  type ReefMoment,
  type Source,
} from '@/src/data/marineJournal';

export const metadata: Metadata = {
  title: 'Marine Encounters',
  description:
    'A journal of the animals I have met in the ocean: a hawksbill and a kayak sandbar full of blacktips and stingrays on Mo’orea, manta and eagle rays in Bora Bora, and a blue whale off Los Cabos.',
  alternates: { canonical: '/photography/marine' },
  openGraph: {
    title: 'Marine Encounters | Sids Neural Net',
    description: 'A journal of the animals I have met in the ocean, in my own footage.',
    url: '/photography/marine',
    images: ['/marine/blue-whale.jpg'],
  },
};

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

function Entry({ entry, firstMet }: { entry: JournalEntry; firstMet?: JournalEntry }) {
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
          {entry.date && (
            <>
              <time dateTime={entry.date}>{short(entry.date)}</time> ·{' '}
            </>
          )}
          <Earth leg={leg} />
        </p>
        {first && <IlandLink kind="marine" id={species.id} className="mt-2" />}
        {!first && firstMet && (
          <a href={`#${species.id}`} className={`mt-2 inline-block ${label} ${link}`}>
            first met {firstMet.trip.id === entry.trip.id ? `on ${firstMet.leg.name}` : `in ${firstMet.trip.region}`} ↑
          </a>
        )}
      </header>

      <div className="min-w-0 lg:col-span-9">
        <MarineClip
          media={lead}
          openKey={clipKey(lead)}
          label={`${species.commonName}, ${leg.name}`}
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

const KIND: Record<Adventure['kind'], string> = { 'on land': 'on land', food: 'food', learned: 'what I learned' };

function AdventureNote({ it }: { it: Adventure }) {
  return (
    <aside id={it.id} aria-label={it.title} className="scroll-mt-24 border-t border-white/10 py-12 lg:grid lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-3">
        <p className={`${label} text-cyan/60`}>{KIND[it.kind]}</p>
        <h4 className="mt-2 text-xl font-light tracking-tight text-white sm:text-2xl">{it.title}</h4>
      </div>
      <div className="mt-4 lg:col-span-9 lg:mt-0">
        {!!it.photos?.length && (
          <div className="mb-8 flex flex-wrap items-end gap-4">
            {it.photos.map((p) => (
              <figure key={p.src} className="m-0" style={{ width: `min(100%, ${Math.round((320 * p.width) / p.height)}px)` }}>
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
        <More summary={it.kind === 'learned' ? 'what I learned' : 'the story'}>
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

function ReefMoments({ moments, leg }: { moments: ReefMoment[]; leg: Leg }) {
  return (
    <section aria-label={`Reef life, ${leg.name}`} className="border-t border-white/10 py-12 lg:grid lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-3">
        <p className={`${label} text-cyan/60`}>reef life</p>
        <h4 className="mt-2 text-xl font-light tracking-tight text-white sm:text-2xl">Smaller moments</h4>
      </div>
      <ul className="m-0 mt-6 grid list-none gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:col-span-9 lg:mt-0">
        {moments.map((m) => (
          <li key={m.id} id={m.id} className="scroll-mt-24">
            <MarineClip
              media={{ video: m.video, poster: m.poster, durationSeconds: 4, aspectRatio: '16 / 9' }}
              label={`${m.name}, ${leg.name}`}
              showCaption={false}
            />
            <p className="mt-3 text-[15px] text-white/85">
              {m.name}
              {m.scientificName && (
                <span className={`ml-2 text-sm text-white/40 ${italic(m.scientificName) ? 'italic' : ''}`}>{m.scientificName}</span>
              )}
            </p>
            <p className="mt-1 text-sm leading-6 text-white/55">{m.caption}</p>
            {m.more && (
              <More summary="more">
                <p className="m-0 text-sm leading-6">{m.more}</p>
                <Sources sources={m.sources} />
              </More>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function MarinePage() {
  const chapters = journal();
  const unfilmed = notYetShown();
  const firstMet = (id: string) => chapters.flatMap((c) => c.entries).find((e) => e.first && e.species.id === id);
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
            {chapters.map((c) => (
              <div key={c.trip.id}>
                <a href={`#${c.trip.id}`} className={`${label} ${link}`}>
                  {c.trip.region}
                </a>
                <ol className="m-0 mt-3 list-none space-y-1.5 p-0">
                  {c.entries.map((e) => (
                    <li key={e.anchor}>
                      <a href={`#${e.anchor}`} className={`flex gap-3 text-sm text-white/60 ${link}`}>
                        <span className="w-12 shrink-0 font-mono text-[10px] leading-5 text-white/30">{e.date ? short(e.date) : ''}</span>
                        {e.species.commonName}
                      </a>
                    </li>
                  ))}
                  {c.trip.legs.flatMap((l) => adventures[l.id] ?? []).map((a) => (
                    <li key={a.id}>
                      <a href={`#${a.id}`} className={`flex gap-3 text-sm text-white/45 ${link}`}>
                        <span className="w-12 shrink-0 font-mono text-[10px] leading-5 text-white/25">{a.kind === 'learned' ? 'learned' : a.kind}</span>
                        {a.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </nav>
        </section>

        {chapters.map((c) => (
          <section key={c.trip.id} id={c.trip.id} aria-labelledby={`${c.trip.id}-title`} className="mt-24 scroll-mt-24">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-b border-white/15 pb-5">
              <h2 id={`${c.trip.id}-title`} className="text-4xl font-extralight tracking-tight text-white sm:text-5xl">
                {c.trip.region}
              </h2>
              <p className={`w-full sm:ml-auto sm:w-auto ${label}`}>{month(c.trip.from)}</p>
            </div>
            {c.legs
              .filter(({ leg, entries }) => entries.length > 0 || legNotes[leg.id] || adventures[leg.id] || reefMoments[leg.id])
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
                      <Entry key={e.anchor} entry={e} firstMet={e.first ? undefined : firstMet(e.species.id)} />
                    ))}
                  </div>
                  {reefMoments[leg.id] && <ReefMoments moments={reefMoments[leg.id]} leg={leg} />}
                  {adventures[leg.id]?.map((a) => <AdventureNote key={a.id} it={a} />)}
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
