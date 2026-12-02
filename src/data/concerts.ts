/**
 * Concerts: every show Sid has been to, from his own list, with dates pinned where two independent things
 * agree: a published date for that lineup and videos in his photo library that night. See docs/concerts.md.
 *
 * Rules:
 * - The artists and grouping come from Sid's list; names are normalised to how the artists spell them.
 * - `confidence: 'confirmed'` means a published date for the lineup and videos in the library that night.
 *   `'published'` means a published date only. `'approx'` means the date is not pinned yet: `when` says the era,
 *   taken from where the show sits in Sid's list between dated shows. Nothing approximate shows a day.
 * - Shows link to the trip they were part of (src/data/travel.ts), or to the chapter Sid was living in.
 */

export type SetEntry = {
  /** As billed: "Neonix b2b Syzy", "Bloodsport". */
  name: string;
  /** The artists in the set when the billing hides them (Bloodsport is Riot Ten b2b SAYMYNAME). */
  members?: string[];
  note?: string;
};

export type FestivalDay = { label: string; date?: string; sets: SetEntry[] };

export type Concert = {
  id: string;
  title: string;
  kind: 'festival' | 'show';
  /** ISO date of the show, or the first day of a festival. Absent when not pinned. */
  date?: string;
  to?: string;
  /** For unpinned shows: the era, e.g. "2022, Houston". */
  when?: string;
  /** For ordering unpinned shows among pinned ones. */
  sort: string;
  confidence: 'confirmed' | 'published' | 'approx';
  venue?: string;
  city?: string;
  sets: SetEntry[];
  days?: FestivalDay[];
  note?: string;
  /** A trip page in src/data/travel.ts. */
  trip?: string;
  /** A day trip id, when the show was a day out from home. */
  dayTrip?: string;
  /** Videos in the library that night, when counted. */
  videos?: number;
  sources?: string[];
};

const s = (...names: string[]): SetEntry[] => names.map((name) => ({ name }));

const SL = 'Stereo Live';
const NINE = '9PM Music Venue';
const HOU = 'Houston, TX';
const SD = 'San Diego, CA';

export const concerts: Concert[] = [
  // 2018 and 2019, the San Diego years.
  {
    id: 'illenium-awake-2018',
    title: 'Illenium: Awake Tour 2.0',
    kind: 'show',
    date: '2018-11-21',
    sort: '2018-11-21',
    confidence: 'published',
    venue: 'Bill Graham Civic Auditorium',
    city: 'San Francisco, CA',
    note: 'The hometown kickoff of the Awake 2.0 tour, the night before Thanksgiving.',
    sources: ['https://sfbayca.com/?p=321320'],
    sets: [
      { name: 'Illenium', note: 'Awake live show, with Trivecta and Dabin on guitars' },
      ...s('Vanic', 'KJ Sawka'),
    ],
  },
  {
    id: 'led-anniversary-2019',
    title: 'LED Anniversary VIII',
    kind: 'show',
    date: '2019-02-17',
    sort: '2019-02-17',
    confidence: 'published',
    venue: 'Pechanga Arena',
    city: SD,
    sets: s('RL Grime', 'k?d', 'Ray Volpe'),
    sources: ['https://pechangaarenasd.com/?p=5680'],
  },
  {
    id: 'ultra-2019',
    title: 'Ultra Music Festival',
    kind: 'festival',
    date: '2019-03-29',
    to: '2019-03-31',
    sort: '2019-03-29',
    confidence: 'confirmed',
    venue: 'Virginia Key',
    city: 'Miami, FL',
    sets: s('Fedde Le Grand', 'Matoma', 'Nicky Romero', 'Louis the Child', 'ODESZA', 'Galantis', 'Marshmello'),
    trip: 'florida-2019',
    videos: 76,
  },
  {
    id: 'edc-2019',
    title: 'EDC Las Vegas',
    kind: 'festival',
    date: '2019-05-17',
    to: '2019-05-19',
    sort: '2019-05-17',
    confidence: 'confirmed',
    venue: 'Las Vegas Motor Speedway',
    city: 'Las Vegas, NV',
    sets: [],
    days: [
      { label: 'Day 1', date: '2019-05-17', sets: s('Loud Luxury', 'Elephante', 'Alison Wonderland', 'David Guetta', 'Alesso', 'Excision') },
      { label: 'Day 2', date: '2019-05-18', sets: s('Martin Garrix', 'Cash Cash', 'Valentino Khan', 'Don Diablo', 'Tiësto') },
      { label: 'Day 3', date: '2019-05-19', sets: s('Illenium', 'Boombox Cartel') },
    ],
    trip: 'edc-las-vegas-2019',
    videos: 56,
  },
  {
    id: 'led-2019',
    title: 'LED Presents',
    kind: 'show',
    when: '2019, San Diego',
    sort: '2019-06-01',
    confidence: 'approx',
    city: SD,
    sets: s('Galantis', 'Manila Killa', 'Ekali', 'Midnight Tyrannosaurus'),
  },
  { id: 'elephante-omnia-2019', title: 'Elephante', kind: 'show', when: '2019, San Diego', sort: '2019-06-02', confidence: 'approx', venue: 'Omnia', city: SD, sets: s('Elephante') },
  { id: 'lookas-bassmnt-2019', title: 'Lookas', kind: 'show', when: '2019, San Diego', sort: '2019-06-03', confidence: 'approx', venue: 'Bassmnt', city: SD, sets: s('Lookas') },
  { id: 'quix-bassmnt-2019', title: 'QUIX', kind: 'show', when: '2019, San Diego', sort: '2019-06-04', confidence: 'approx', venue: 'Bassmnt', city: SD, sets: s('QUIX') },
  { id: 'armnhmr-bassmnt-2019', title: 'ARMNHMR', kind: 'show', when: '2019, San Diego', sort: '2019-06-05', confidence: 'approx', venue: 'Bassmnt', city: SD, sets: s('ARMNHMR') },
  {
    id: 'alchemy-2019',
    title: 'The Alchemy Tour',
    kind: 'show',
    date: '2019-10-12',
    sort: '2019-10-12',
    confidence: 'published',
    venue: 'Petco Park',
    city: SD,
    sets: [{ name: 'Gud Vibrations', members: ['SLANDER', 'NGHTMRE'], note: 'SLANDER and NGHTMRE together' }, ...s('Seven Lions')],
    sources: ['https://www.jambase.com/show/nghtmre-petco-park-20191012'],
  },
  {
    id: 'illenium-ascend-2019',
    title: 'Illenium: The Ascend Tour',
    kind: 'show',
    date: '2019-12-06',
    sort: '2019-12-06',
    confidence: 'confirmed',
    venue: 'Pechanga Arena',
    city: SD,
    sets: s('Illenium', 'Dabin', 'William Black'),
    videos: 15,
    sources: ['https://pechangaarenasd.com/?p=6266'],
  },
  {
    id: 'omfg-2019',
    title: 'OMFG New Year’s Eve',
    kind: 'festival',
    when: 'New Year’s Eve 2019',
    sort: '2019-12-31',
    confidence: 'approx',
    venue: 'Pechanga Arena',
    city: SD,
    sets: s('SLANDER'),
    note: 'Library has videos on Dec 31, 2019 and Jan 1, 2020; the night is not yet matched to a set time.',
  },
  { id: 'gryffin-soma-2019', title: 'Gryffin', kind: 'show', when: '2019, San Diego', sort: '2019-12-20', confidence: 'approx', venue: 'Soma', city: SD, sets: [{ name: 'Gryffin', note: 'VIP' }] },

  // Late 2021 to early 2022: Nova SD and the Sentiment Tour.
  { id: 'jauz-otde-nova', title: 'Jauz: Off the Deep End', kind: 'show', when: '2021–22, San Diego', sort: '2022-01-01', confidence: 'approx', venue: 'Nova SD', city: SD, sets: [{ name: 'Jauz', note: 'Off the Deep End set' }] },
  { id: 'elephante-nova', title: 'Elephante', kind: 'show', when: '2021–22, San Diego', sort: '2022-01-02', confidence: 'approx', venue: 'Nova SD', city: SD, sets: s('Elephante') },
  {
    id: 'sentiment-tour-2022',
    title: 'Said the Sky: Sentiment Tour',
    kind: 'show',
    date: '2022-03-12',
    sort: '2022-03-12',
    confidence: 'confirmed',
    venue: 'Grand Park',
    city: 'Los Angeles, CA',
    sets: s('Said the Sky', 'Trivecta', 'Kaivon', 'Midnight Kids'),
    trip: 'los-angeles-2022',
    videos: 35,
    sources: ['https://www.concertarchives.org/venues/grand-park?year=2022'],
  },

  // Houston, 2022: between moving in April and Freaky Deaky in October.
  { id: 'sullivan-king-9pm', title: 'Sullivan King', kind: 'show', when: '2022, Houston', sort: '2022-05-01', confidence: 'approx', venue: NINE, city: HOU, sets: s('Sullivan King') },
  { id: 'trivecta-9pm', title: 'Trivecta', kind: 'show', when: '2022, Houston', sort: '2022-05-02', confidence: 'approx', venue: NINE, city: HOU, sets: s('Trivecta', 'Mashbit') },
  { id: 'said-the-sky-9pm', title: 'Said the Sky', kind: 'show', when: '2022, Houston', sort: '2022-05-03', confidence: 'approx', venue: NINE, city: HOU, sets: s('Said the Sky', 'Midnight Kids', 'Elohim', 'Olivver the Kid') },
  { id: 'ray-volpe-sl', title: 'Ray Volpe', kind: 'show', when: '2022, Houston', sort: '2022-05-04', confidence: 'approx', venue: SL, city: HOU, sets: s('Ray Volpe', 'Soltan') },
  { id: 'kill-the-noise-sl', title: 'Kill the Noise', kind: 'show', when: '2022, Houston', sort: '2022-05-05', confidence: 'approx', venue: SL, city: HOU, sets: s('Kill the Noise') },
  { id: 'bear-grillz-9pm', title: 'Bear Grillz', kind: 'show', when: '2022, Houston', sort: '2022-05-06', confidence: 'approx', venue: NINE, city: HOU, sets: s('Bear Grillz', 'Stoned Level', 'Oddprophet', 'OG Nixin') },
  { id: 'chassi-9pm', title: 'Chassi', kind: 'show', when: '2022, Houston', sort: '2022-05-07', confidence: 'approx', venue: NINE, city: HOU, sets: s('Chassi', 'Versa', 'Ruvlo') },
  { id: 'jason-ross-sl', title: 'Jason Ross', kind: 'show', when: '2022, Houston', sort: '2022-05-08', confidence: 'approx', venue: SL, city: HOU, sets: s('Jason Ross', 'Gem & Tauri') },
  { id: 'yetep-sl', title: 'Yetep & Friends', kind: 'show', when: '2022, Houston', sort: '2022-05-09', confidence: 'approx', venue: SL, city: HOU, sets: s('Yetep', 'Senza b2b echoD', 'Danny Olson') },
  { id: 'brondo-sl', title: 'Brondo', kind: 'show', when: '2022, Houston', sort: '2022-05-10', confidence: 'approx', venue: SL, city: HOU, sets: s('Brondo') },
  { id: 'spag-heddy-sl', title: 'Spag Heddy', kind: 'show', when: '2022, Houston', sort: '2022-05-11', confidence: 'approx', venue: SL, city: HOU, sets: [{ name: 'Spag Heddy' }, { name: 'Tynan b2b Hydraulix', note: 'drum & bass set' }] },
  { id: 'wooli-rise', title: 'Wooli', kind: 'show', when: '2022, Houston', sort: '2022-09-01', confidence: 'approx', venue: 'RISE Rooftop', city: HOU, sets: s('Wooli') },
  {
    id: 'freaky-deaky-2022',
    title: 'Freaky Deaky',
    kind: 'festival',
    date: '2022-10-30',
    sort: '2022-10-30',
    confidence: 'confirmed',
    venue: 'Houston Raceway',
    city: 'Baytown, TX',
    sets: s('Nurko', 'Neonix b2b Syzy', 'Audien', 'Two Friends', 'Ace Aura b2b Level Up', 'Gryffin', 'Subtronics', 'Illenium'),
    note: 'The Sunday of the Halloween festival.',
    dayTrip: 'baytown-2022',
    videos: 105,
    sources: ['https://www.jambase.com/festival/freaky-deaky-2022'],
  },
  {
    id: 'blanke-aeon-2022',
    title: 'Blanke: AEON:MODE',
    kind: 'show',
    date: '2022-12-02',
    sort: '2022-12-02',
    confidence: 'confirmed',
    venue: NINE,
    city: HOU,
    sets: [{ name: 'Blanke', note: 'AEON:MODE set' }, { name: 'EDDIE' }],
    videos: 45,
    sources: ['https://discopresents.com/blog?paging=5'],
  },
  {
    id: 'countdown-2022',
    title: 'Countdown NYE',
    kind: 'festival',
    date: '2022-12-30',
    to: '2022-12-31',
    sort: '2022-12-30',
    confidence: 'confirmed',
    venue: 'NOS Events Center',
    city: 'San Bernardino, CA',
    sets: [
      { name: 'SLANDER b2b Sullivan King' },
      { name: 'Bloodsport', members: ['Riot Ten', 'SAYMYNAME'], note: 'Riot Ten b2b SAYMYNAME' },
      ...s('Ray Volpe', 'Dabin', 'Galantis', 'Zedd', 'Valentino Khan', 'Virtual Riot', 'Champagne Drip'),
    ],
    trip: 'countdown-nye-2022',
    videos: 85,
    sources: ['https://electronicmidwest.com/news/socals-countdown-nye-reveals-2022-lineup/'],
  },

  // 2023.
  { id: 'kai-wachi-sl', title: 'Kai Wachi', kind: 'show', when: '2023, Houston', sort: '2023-01-05', confidence: 'approx', venue: SL, city: HOU, sets: s('Kai Wachi', 'Hairitage') },
  { id: 'kd-sl', title: 'k?d', kind: 'show', when: '2023, Houston', sort: '2023-01-06', confidence: 'approx', venue: SL, city: HOU, sets: s('k?d', 'Frosttop') },
  {
    id: 'antifractal-2023',
    title: 'Subtronics: ANTIFRACTAL Tour',
    kind: 'show',
    date: '2023-02-10',
    sort: '2023-02-10',
    confidence: 'confirmed',
    venue: 'Bayou Music Center',
    city: HOU,
    sets: s('Subtronics', 'Virtual Riot'),
    videos: 50,
    sources: ['https://concertful.com/event/649635'],
  },
  { id: 'emorfik-purple-hippo', title: 'Emorfik', kind: 'show', when: '2023, Houston', sort: '2023-02-20', confidence: 'approx', venue: 'Purple Hippo at NDC', city: HOU, sets: s('Emorfik', 'GorillaT') },
  { id: 'layz-sl', title: 'LAYZ', kind: 'show', when: '2023, Houston', sort: '2023-03-01', confidence: 'approx', venue: SL, city: HOU, sets: s('LAYZ', 'Versa') },
  { id: 'barely-alive-sl', title: 'Barely Alive', kind: 'show', when: '2023, Houston', sort: '2023-03-02', confidence: 'approx', venue: SL, city: HOU, sets: s('Barely Alive', "Hi I'm Ghost") },
  { id: 'ghengar-sl', title: 'Ghastly: GHENGAR', kind: 'show', when: '2023, Houston', sort: '2023-03-03', confidence: 'approx', venue: SL, city: HOU, sets: [{ name: 'GHENGAR', note: 'Ghastly’s heavier project' }, { name: 'Muerte' }] },
  { id: 'gareth-emery-sl', title: 'Gareth Emery', kind: 'show', when: '2023, Houston', sort: '2023-03-04', confidence: 'approx', venue: SL, city: HOU, sets: s('Gareth Emery') },
  { id: 'space-laces-sl', title: 'Space Laces', kind: 'show', when: '2023, Houston', sort: '2023-03-05', confidence: 'approx', venue: SL, city: HOU, sets: s('Space Laces') },
  { id: 'funtcase-sl', title: 'Funtcase', kind: 'show', when: '2023, Houston', sort: '2023-03-06', confidence: 'approx', venue: SL, city: HOU, sets: s('Funtcase') },
  {
    id: 'excision-mirage-2023',
    title: 'Excision at the Brooklyn Mirage',
    kind: 'show',
    date: '2023-06-11',
    sort: '2023-06-11',
    confidence: 'confirmed',
    venue: 'Brooklyn Mirage',
    city: 'Brooklyn, NY',
    sets: s('Excision', 'Space Laces', 'LAYZ', 'Stoned Level', 'Drinkurwater'),
    trip: 'new-york-2023',
    videos: 24,
    sources: ['https://concerts50.com/show/excision-in-brooklyn-tickets-jun-11-2023'],
  },
  { id: 'trivecta-sl', title: 'Trivecta', kind: 'show', when: '2023, Houston', sort: '2023-07-01', confidence: 'approx', venue: SL, city: HOU, sets: s('Trivecta') },
  { id: 'atliens-nova', title: 'ATLiens', kind: 'show', when: '2023, San Diego', sort: '2023-07-02', confidence: 'approx', venue: 'Nova SD', city: SD, sets: s('ATLiens', 'Felmax') },
  { id: 'snails-bloom', title: 'Snails', kind: 'show', when: '2023, San Diego', sort: '2023-07-03', confidence: 'approx', venue: 'Bloom', city: SD, sets: s('Snails', 'Pixel Terror') },
  {
    id: 'slander-abw-2023',
    title: 'SLANDER presents A Better World',
    kind: 'show',
    date: '2023-08-26',
    sort: '2023-08-26',
    confidence: 'confirmed',
    venue: 'Los Angeles Convention Center',
    city: 'Los Angeles, CA',
    sets: s('SLANDER', 'Dabin', 'William Black b2b Trivecta', 'IMANU'),
    trip: 'los-angeles-2023',
    videos: 21,
    sources: ['https://concerts50.com/show/slander-in-los-angeles-tickets-aug-26-2023'],
  },
  {
    id: 'deucez-purple-hippo',
    title: 'Deucez',
    kind: 'show',
    when: '2023, Houston',
    sort: '2023-08-30',
    confidence: 'approx',
    venue: 'Purple Hippo at NDC',
    city: HOU,
    sets: s('Deucez'),
    note: 'The last show ever at the venue.',
  },
  {
    id: 'ezoo-2023',
    title: 'Electric Zoo: Hyperspace',
    kind: 'festival',
    date: '2023-09-02',
    to: '2023-09-03',
    sort: '2023-09-02',
    confidence: 'confirmed',
    venue: 'Randall’s Island Park',
    city: 'New York, NY',
    sets: [],
    days: [
      { label: 'Saturday', date: '2023-09-02', sets: s('Moore Kismet', 'NGHTMRE', 'Big Gigantic', 'Alison Wonderland', 'Zedd') },
      {
        label: 'Sunday',
        date: '2023-09-03',
        sets: s('Kumarion', '3LAU', 'Tiësto', 'Kai Wachi', 'Boogie T b2b Dirt Monkey', 'Elderbrook', 'Zeds Dead b2b GRiZ'),
      },
    ],
    note: 'Day one was cancelled; Saturday opened hours late. Sunday ran as planned.',
    trip: 'new-york-2023-labor-day',
    videos: 33,
    sources: ['https://www.timeout.com/newyork/nightlife/electric-zoo', 'https://uproxx.com/music/electric-zoo-set-times-2023/'],
  },
  { id: 'crankdat-sl', title: 'Crankdat', kind: 'show', when: 'Fall 2023, Houston', sort: '2023-10-15', confidence: 'approx', venue: SL, city: HOU, sets: s('Crankdat', 'Samplifire', 'Louisjayxx') },
  {
    id: 'give-thanks-2023',
    title: 'Give Thanks Festival',
    kind: 'festival',
    date: '2023-11-22',
    sort: '2023-11-22',
    confidence: 'confirmed',
    venue: 'Cow Palace',
    city: 'Daly City, CA',
    sets: [...s('Subtronics', 'Wooli'), { name: 'Bear Grillz b2b Riot Ten' }, { name: 'Level Up' }],
    note: 'Thanksgiving eve. The festival ran Nov 22 and 25; the videos are from the 22nd into the early 23rd.',
    trip: 'give-thanks-2023',
    videos: 36,
    sources: ['https://www.edmtunes.com/?p=344019'],
  },
  { id: 'eptic-sl', title: 'Eptic', kind: 'show', when: 'Late 2023, Houston', sort: '2023-12-05', confidence: 'approx', venue: SL, city: HOU, sets: s('Eptic', 'Eliminate') },
  { id: 'kompany-sl', title: 'Kompany', kind: 'show', when: 'Late 2023, Houston', sort: '2023-12-06', confidence: 'approx', venue: SL, city: HOU, sets: s('Kompany', 'GorillaT') },
];

/** Every set of a show, festival days included. */
export function setsOf(c: Concert): SetEntry[] {
  return [...c.sets, ...(c.days ?? []).flatMap((d) => d.sets)];
}

/** The artists in a set: "A b2b B" is both, and a named duo lists its members too. */
export function artistsInSet(set: SetEntry): string[] {
  const names = set.name.split(/\s+b2b\s+/i).map((n) => n.trim());
  return [...new Set([...names, ...(set.members ?? [])])];
}

export const artistKey = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9?]+/g, '-')
    .replace(/^-|-$/g, '');

export type ArtistEntry = { key: string; name: string; shows: Concert[] };

/** Every artist, with the shows Sid saw them at, most-seen first then by name. */
export function artistIndex(list: Concert[] = concerts): ArtistEntry[] {
  const map = new Map<string, ArtistEntry>();
  for (const c of list) {
    for (const set of setsOf(c)) {
      for (const name of artistsInSet(set)) {
        const key = artistKey(name);
        const entry = map.get(key) ?? { key, name, shows: [] };
        if (!entry.shows.includes(c)) entry.shows.push(c);
        map.set(key, entry);
      }
    }
  }
  return [...map.values()].sort((a, b) => b.shows.length - a.shows.length || a.name.localeCompare(b.name));
}

/** Newest first. */
export function concertsByDate(list: Concert[] = concerts): Concert[] {
  return [...list].sort((a, b) => b.sort.localeCompare(a.sort));
}

export function concertYear(c: Concert): string {
  return (c.date ?? c.sort).slice(0, 4);
}

export function concertStats(list: Concert[] = concerts) {
  const artists = artistIndex(list);
  return {
    shows: list.length,
    festivals: list.filter((c) => c.kind === 'festival').length,
    artists: artists.length,
    venues: new Set(list.map((c) => c.venue).filter(Boolean)).size,
    dated: list.filter((c) => c.date).length,
  };
}

/** The shows on a trip, for linking from trip pages. */
export function concertsOnTrip(tripId: string): Concert[] {
  return concerts.filter((c) => c.trip === tripId);
}

/** Which chapter a show without a trip belongs to: it has to be in that chapter's city and dates. */
const CHAPTER_CITY: Record<string, (c: Concert) => boolean> = {
  'san-diego-years': (c) => c.city === SD,
  'houston-years': (c) => Boolean(c.city?.endsWith(', TX')),
};

export function concertsInChapter(chapter: { id: string; from: string; to?: string }): Concert[] {
  const inCity = CHAPTER_CITY[chapter.id];
  if (!inCity) return [];
  return concerts.filter((c) => {
    if (c.trip || !inCity(c)) return false;
    const d = c.date ?? c.sort;
    return d >= chapter.from && (!chapter.to || d <= chapter.to);
  });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function day(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "30 Oct 2022", "17–19 May 2019", or the era for unpinned shows. */
export function dateLabel(c: Concert): string {
  if (!c.date) return c.when ?? concertYear(c);
  if (!c.to || c.to === c.date) return day(c.date);
  const [y1, m1, d1] = c.date.split('-').map(Number);
  const [y2, m2, d2] = c.to.split('-').map(Number);
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${MONTHS[m1 - 1]} ${y1}`;
  return `${day(c.date)} – ${day(c.to)}`;
}
