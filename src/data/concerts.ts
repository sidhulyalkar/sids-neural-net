/**
 * Concerts: every show Sid has been to, from his own list, with dates pinned where two independent things
 * agree: a published date for that lineup and videos in his photo library that night. See docs/concerts.md.
 *
 * Rules:
 * - The artists and grouping come from Sid's list; names are normalised to how the artists spell them.
 * - `confidence: 'confirmed'` means a date from a ticket confirmation or the published lineup, and videos in the
 *   library that night. `'ticket'` means the date on Sid's ticket only; `'published'` a published date only.
 *   `'approx'` means the date is not pinned yet: `when` says the era, taken from where the show sits in Sid's
 *   list between dated shows. Nothing approximate shows a day.
 * - Shows found in Sid's ticket emails but missing from his own list carry `review: true` until he confirms them.
 *   Ticket emails are read for the event, date and venue only; nothing else from them is used.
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
  confidence: 'confirmed' | 'ticket' | 'published' | 'approx';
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
  /** Found in my ticket emails but not on my own list yet: for me to confirm. */
  review?: boolean;
};

const s = (...names: string[]): SetEntry[] => names.map((name) => ({ name }));

const SL = 'Stereo Live';
const NINE = '9PM Music Venue';
const HOU = 'Houston, TX';
const SD = 'San Diego, CA';
const SF = 'San Francisco, CA';
const MIDWAY = 'The Midway';

export const concerts: Concert[] = [
  // 2016, before college.
  {
    id: 'geazy-logic-2016',
    title: 'G-Eazy & Logic: The Endless Summer Tour',
    kind: 'show',
    date: '2016-07-08',
    sort: '2016-07-08',
    confidence: 'ticket',
    venue: 'Shoreline Amphitheatre',
    city: 'Mountain View, CA',
    sets: s('G-Eazy', 'Logic'),
    review: true,
  },

  // 2018 and 2019, the San Diego years.
  {
    id: 'illenium-awake-2018',
    title: 'Illenium: Awake Tour 2.0',
    kind: 'show',
    date: '2018-11-23',
    sort: '2018-11-23',
    confidence: 'confirmed',
    venue: 'Bill Graham Civic Auditorium',
    city: 'San Francisco, CA',
    note: 'The Bay Area night of the Awake 2.0 tour, the day after Thanksgiving.',
    videos: 5,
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
    id: 'ghastly-ritual-2019',
    title: 'Ghastly presents Ritual',
    kind: 'show',
    date: '2019-03-27',
    sort: '2019-03-27',
    confidence: 'ticket',
    city: SD,
    sets: s('Ghastly'),
    review: true,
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
  { id: 'armnhmr-bassmnt-2019', title: 'ARMNHMR', kind: 'show', when: '2019, San Diego', sort: '2019-06-05', confidence: 'approx', venue: 'Bassmnt', city: SD, sets: s('ARMNHMR') },
  { id: 'droeloe-bassmnt-2019', title: 'DROELOE', kind: 'show', date: '2019-08-03', sort: '2019-08-03', confidence: 'ticket', venue: 'Bassmnt', city: SD, sets: s('DROELOE'), review: true },
  { id: 'quix-bassmnt-2019', title: 'QUIX', kind: 'show', date: '2019-10-05', sort: '2019-10-05', confidence: 'ticket', venue: 'Bassmnt', city: SD, sets: s('QUIX') },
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
    id: 'gryffin-soma-2019',
    title: 'Gryffin',
    kind: 'show',
    date: '2019-12-07',
    sort: '2019-12-07',
    confidence: 'confirmed',
    venue: 'SOMA',
    city: SD,
    sets: [{ name: 'Gryffin', note: 'VIP' }],
    note: 'The meet & greet package, the night after Illenium.',
    videos: 5,
  },
  {
    id: 'omfg-2019',
    title: 'OMFG! New Year’s Eve',
    kind: 'festival',
    date: '2019-12-30',
    to: '2019-12-31',
    sort: '2019-12-30',
    confidence: 'confirmed',
    venue: 'LED Dome, Pechanga Arena',
    city: SD,
    sets: s('SLANDER'),
    note: 'LED Presents’ two-night New Year’s run. The videos are from the 31st into New Year’s Day.',
    videos: 24,
  },

  // 2020 and 2021.
  { id: 'riot-ten-hob-2020', title: 'Riot Ten', kind: 'show', date: '2020-02-28', sort: '2020-02-28', confidence: 'ticket', venue: 'House of Blues', city: SD, sets: s('Riot Ten'), review: true },
  {
    id: 'mitis-palladium-2021',
    title: 'MitiS',
    kind: 'show',
    date: '2021-09-25',
    sort: '2021-09-25',
    confidence: 'confirmed',
    venue: 'Hollywood Palladium',
    city: 'Los Angeles, CA',
    sets: s('MitiS'),
    trip: 'los-angeles-2021',
    videos: 25,
    review: true,
  },

  // Early 2022: the last months in San Diego, and the Sentiment Tour.
  { id: 'subtronics-soma-2022', title: 'Subtronics', kind: 'show', date: '2022-01-22', sort: '2022-01-22', confidence: 'ticket', venue: 'SOMA', city: SD, sets: s('Subtronics'), review: true },
  {
    id: 'jauz-otde-nova',
    title: 'Jauz: Off the Deep End',
    kind: 'show',
    date: '2022-03-04',
    sort: '2022-03-04',
    confidence: 'confirmed',
    venue: 'Nova SD',
    city: SD,
    sets: [{ name: 'Jauz', note: 'Off the Deep End set' }],
    videos: 6,
  },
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

  // Houston, 2022, with a few nights back in San Diego.
  { id: 'dj-soda-sl-2022', title: 'DJ SODA', kind: 'show', date: '2022-05-07', sort: '2022-05-07', confidence: 'ticket', venue: SL, city: HOU, sets: s('DJ SODA'), review: true },
  {
    id: 'said-the-sky-9pm',
    title: 'Said the Sky',
    kind: 'show',
    date: '2022-05-19',
    sort: '2022-05-19',
    confidence: 'confirmed',
    venue: NINE,
    city: HOU,
    sets: s('Said the Sky', 'Midnight Kids', 'Elohim', 'Olivver the Kid'),
    videos: 7,
  },
  { id: 'jvna-rise-2022', title: 'JVNA', kind: 'show', date: '2022-05-27', sort: '2022-05-27', confidence: 'ticket', venue: 'RISE Rooftop', city: HOU, sets: s('JVNA'), review: true },
  { id: 'yellow-claw-nova-2022', title: 'Yellow Claw', kind: 'show', date: '2022-06-03', sort: '2022-06-03', confidence: 'confirmed', venue: 'Nova SD', city: SD, sets: s('Yellow Claw'), videos: 8, review: true },
  {
    id: 'bassjackers-boat-2022',
    title: 'Spinnin’ Sessions Boat Party',
    kind: 'show',
    date: '2022-06-10',
    sort: '2022-06-10',
    confidence: 'ticket',
    venue: 'San Diego Bay',
    city: SD,
    sets: s('Bassjackers', 'Firebeatz'),
    review: true,
  },
  { id: 'sullivan-king-9pm', title: 'Sullivan King', kind: 'show', date: '2022-06-18', sort: '2022-06-18', confidence: 'confirmed', venue: NINE, city: HOU, sets: s('Sullivan King'), videos: 21 },
  { id: 'kill-the-noise-sl', title: 'Kill the Noise: Embrace Album Tour', kind: 'show', date: '2022-07-02', sort: '2022-07-02', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Kill the Noise'), videos: 24 },
  { id: 'trivecta-9pm', title: 'Trivecta', kind: 'show', date: '2022-07-29', sort: '2022-07-29', confidence: 'confirmed', venue: NINE, city: HOU, sets: s('Trivecta', 'Mashbit'), videos: 28 },
  { id: 'bear-grillz-9pm', title: 'Bear Grillz', kind: 'show', date: '2022-08-20', sort: '2022-08-20', confidence: 'confirmed', venue: NINE, city: HOU, sets: s('Bear Grillz', 'Stoned Level', 'Oddprophet', 'OG Nixin'), videos: 50 },
  { id: 'chassi-9pm', title: 'Chassi', kind: 'show', when: '2022, Houston', sort: '2022-08-25', confidence: 'approx', venue: NINE, city: HOU, sets: s('Chassi', 'Versa', 'Ruvlo') },
  { id: 'ray-volpe-sl', title: 'Ray Volpe', kind: 'show', date: '2022-08-27', sort: '2022-08-27', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Ray Volpe', 'Soltan'), videos: 34 },
  { id: 'yetep-sl', title: 'Yetep & Friends', kind: 'show', date: '2022-09-10', sort: '2022-09-10', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Yetep', 'Senza b2b echoD', 'Danny Olson'), videos: 16 },
  { id: 'jason-ross-sl', title: 'Jason Ross: The Atlas Tour', kind: 'show', date: '2022-09-30', sort: '2022-09-30', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Jason Ross', 'Gem & Tauri'), videos: 15 },
  {
    id: 'spag-heddy-sl',
    title: 'Spag Heddy',
    kind: 'show',
    date: '2022-10-15',
    sort: '2022-10-15',
    confidence: 'confirmed',
    venue: SL,
    city: HOU,
    sets: [{ name: 'Spag Heddy' }, { name: 'Tynan b2b Hydraulix', note: 'drum & bass set' }],
    videos: 17,
  },
  {
    id: 'wooli-rise',
    title: 'Freaky Deaky Afterparty ft. Wooli',
    kind: 'show',
    date: '2022-10-29',
    sort: '2022-10-29',
    confidence: 'ticket',
    venue: 'RISE Rooftop',
    city: HOU,
    sets: s('Wooli'),
  },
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
  { id: 'inhuman-rise-2022', title: 'Halloween at RISE', kind: 'show', date: '2022-10-31', sort: '2022-10-31', confidence: 'ticket', venue: 'RISE Rooftop', city: HOU, sets: s('INHUMAN', 'OMAS', 'Xorcist'), review: true },
  { id: 'brondo-sl', title: 'Brondo', kind: 'show', date: '2022-11-04', sort: '2022-11-04', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Brondo'), videos: 12 },
  { id: 'elephante-nova', title: 'Elephante: Heavy Glow Tour', kind: 'show', date: '2022-11-11', sort: '2022-11-11', confidence: 'ticket', venue: 'Nova SD', city: SD, sets: s('Elephante') },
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
  { id: 'kai-wachi-sl', title: 'Kai Wachi: SKINS Tour', kind: 'show', date: '2023-01-14', sort: '2023-01-14', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Kai Wachi', 'Hairitage'), videos: 23 },
  { id: 'kd-sl', title: 'k?d: Cage Script Tour', kind: 'show', date: '2023-01-27', sort: '2023-01-27', confidence: 'confirmed', venue: SL, city: HOU, sets: s('k?d', 'Frosttop', 'Chyl'), videos: 12 },
  {
    id: 'barely-alive-sl',
    title: 'Barely Alive: Feel the Panic Tour',
    kind: 'show',
    when: 'Early 2023, Houston',
    sort: '2023-02-01',
    confidence: 'approx',
    venue: SL,
    city: HOU,
    sets: s('Barely Alive', "Hi I'm Ghost"),
    note: 'Ticket bought 23 Jan 2023; the show date is not on it.',
  },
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
  { id: 'layz-sl', title: 'LAYZ: Eye of the Storm', kind: 'show', date: '2023-03-18', sort: '2023-03-18', confidence: 'confirmed', venue: SL, city: HOU, sets: s('LAYZ', 'Versa'), videos: 13 },
  { id: 'space-laces-sl', title: 'Space Laces', kind: 'show', date: '2023-04-08', sort: '2023-04-08', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Space Laces'), videos: 11 },
  {
    id: 'ghengar-sl',
    title: 'Ghastly presents GHENGAR',
    kind: 'show',
    date: '2023-04-28',
    sort: '2023-04-28',
    confidence: 'confirmed',
    venue: SL,
    city: HOU,
    sets: [{ name: 'GHENGAR', note: 'Ghastly’s heavier project' }, { name: 'Muerte' }],
    videos: 12,
  },
  { id: 'funtcase-sl', title: 'Funtcase', kind: 'show', date: '2023-05-06', sort: '2023-05-06', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Funtcase'), videos: 2 },
  { id: 'gareth-emery-sl', title: 'Gareth Emery', kind: 'show', date: '2023-06-02', sort: '2023-06-02', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Gareth Emery'), videos: 12 },
  {
    id: 'gov-ball-2023',
    title: 'Governors Ball',
    kind: 'festival',
    date: '2023-06-10',
    sort: '2023-06-10',
    confidence: 'confirmed',
    venue: 'Flushing Meadows Corona Park',
    city: 'Queens, NY',
    sets: [{ name: 'ODESZA', note: 'Saturday headliner' }],
    note: 'A Saturday ticket, the night before Excision. The rest of the day’s sets are still to match.',
    trip: 'new-york-2023',
    videos: 12,
    review: true,
    sources: ['https://www.timeout.com/newyork/news/the-governors-ball-2023-lineup-has-been-announced-and-its-amazing-011723'],
  },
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
  { id: 'trivecta-sl', title: 'Trivecta', kind: 'show', date: '2023-06-16', sort: '2023-06-16', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Trivecta'), videos: 16 },
  { id: 'atliens-nova', title: 'Bassrush presents ATLiens', kind: 'show', date: '2023-07-28', sort: '2023-07-28', confidence: 'ticket', venue: 'Nova SD', city: SD, sets: s('ATLiens', 'Felmax') },
  { id: 'cash-cash-nova-2023', title: 'Cash Cash', kind: 'show', date: '2023-07-29', sort: '2023-07-29', confidence: 'ticket', venue: 'Nova SD', city: SD, sets: s('Cash Cash'), review: true },
  { id: 'snails-bloom', title: 'Snails', kind: 'show', when: '2023, San Diego', sort: '2023-07-30', confidence: 'approx', venue: 'Bloom', city: SD, sets: s('Snails', 'Pixel Terror') },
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
  { id: 'cheat-codes-noto-2023', title: 'Cheat Codes', kind: 'show', date: '2023-09-08', sort: '2023-09-08', confidence: 'ticket', venue: 'NOTO', city: HOU, sets: s('Cheat Codes'), review: true },
  { id: 'atliens-sl-2023', title: 'ATLiens', kind: 'show', date: '2023-09-09', sort: '2023-09-09', confidence: 'confirmed', venue: SL, city: HOU, sets: s('ATLiens', 'YOOKiE', 'Shiverz', 'Cyclops'), videos: 5, review: true },
  { id: 'crankdat-sl', title: 'Crankdat', kind: 'show', date: '2023-10-20', sort: '2023-10-20', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Crankdat', 'Samplifire', 'Louisjayxx'), videos: 18 },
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
  { id: 'eptic-sl', title: 'Eptic: Hell on Earth', kind: 'show', date: '2023-12-08', sort: '2023-12-08', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Eptic', 'Eliminate'), videos: 12 },
  { id: 'kompany-sl', title: 'Kompany presents Quorum', kind: 'show', date: '2023-12-15', sort: '2023-12-15', confidence: 'confirmed', venue: SL, city: HOU, sets: s('Kompany', 'GorillaT'), videos: 31 },

  // 2024 onward: back in the Bay Area.
  {
    id: 'illenium-trilogy-la-2024',
    title: 'Illenium: Trilogy Los Angeles',
    kind: 'show',
    date: '2024-02-03',
    sort: '2024-02-03',
    confidence: 'confirmed',
    venue: 'SoFi Stadium',
    city: 'Inglewood, CA',
    sets: [{ name: 'Illenium', note: 'three sets, night two' }],
    videos: 32,
    review: true,
    sources: ['https://www.sofistadium.com/events/detail/illenium'],
  },
  { id: 'blanke-emergence-2024', title: 'Blanke: Earth to the Stars, Emergence', kind: 'show', date: '2024-03-30', sort: '2024-03-30', confidence: 'confirmed', venue: MIDWAY, city: SF, sets: s('Blanke'), videos: 15, review: true },
  { id: 'dabin-frost-2024', title: 'Dabin', kind: 'show', date: '2024-04-28', sort: '2024-04-28', confidence: 'confirmed', venue: 'Frost Amphitheater', city: 'Stanford, CA', sets: s('Dabin'), videos: 16, review: true },
  { id: 'hedex-mhitr-2024', title: 'Bassrush: HEDEX presents MHITR', kind: 'show', date: '2024-07-26', sort: '2024-07-26', confidence: 'confirmed', venue: MIDWAY, city: SF, sets: s('HEDEX'), videos: 12, review: true },
  { id: 'zeds-dead-regency-2024', title: 'Zeds Dead', kind: 'show', date: '2024-11-14', sort: '2024-11-14', confidence: 'confirmed', venue: 'The Regency Ballroom', city: SF, sets: s('Zeds Dead'), videos: 7, review: true },
  {
    id: 'volpeverse-2024',
    title: 'Ray Volpe: VOLPEVERSE',
    kind: 'show',
    date: '2024-11-16',
    sort: '2024-11-16',
    confidence: 'ticket',
    venue: 'The Republik',
    city: 'Honolulu, HI',
    sets: s('Ray Volpe'),
    trip: 'oahu-2024',
    review: true,
  },
  {
    id: 'cyclops-desert-2025',
    title: 'Subtronics presents Cyclops Desert',
    kind: 'festival',
    date: '2025-03-07',
    to: '2025-03-08',
    sort: '2025-03-07',
    confidence: 'confirmed',
    venue: 'Rawhide at Wild Horse Pass',
    city: 'Chandler, AZ',
    sets: [{ name: 'Subtronics', note: 'headlined both nights' }],
    note: 'The rest of the bill is still to match.',
    videos: 8,
    review: true,
    sources: ['https://housewub.org/subtronics-unveils-cyclops-desert-a-two-day-bass-event-in-arizona/'],
  },
  {
    id: 'wobbleland-2025',
    title: 'Wobbleland',
    kind: 'festival',
    date: '2025-07-11',
    to: '2025-07-12',
    sort: '2025-07-11',
    confidence: 'confirmed',
    venue: 'Cow Palace',
    city: 'Daly City, CA',
    sets: s('ATLiens', 'Crankdat', 'LAYZ', 'Skellytyn', 'YDG', 'Midnight Tyrannosaurus', 'Reaper', 'Barely Alive', 'HEYZ'),
    note: 'Two-day pass. These are the acts on the bill; which sets I caught is still to match.',
    videos: 71,
    review: true,
    sources: ['https://edmidentity.com/?p=253817'],
  },
  { id: 'submerged-2025', title: 'Submerged w/ WonkyWilla', kind: 'show', date: '2025-08-09', sort: '2025-08-09', confidence: 'confirmed', venue: 'Public Works', city: SF, sets: s('WonkyWilla'), videos: 6, review: true },
  { id: 'vanic-temple-2025', title: 'Vanic', kind: 'show', date: '2025-09-12', sort: '2025-09-12', confidence: 'confirmed', venue: 'Temple', city: SF, sets: s('Vanic'), videos: 6, review: true },
  { id: 'nikademis-f8-2025', title: 'RISE Collective presents Nikademis', kind: 'show', date: '2025-09-19', sort: '2025-09-19', confidence: 'ticket', venue: 'F8', city: SF, sets: s('Nikademis'), review: true },
  { id: 'hostage-situation-2025', title: 'Hostage Situation', kind: 'show', date: '2025-10-11', sort: '2025-10-11', confidence: 'confirmed', venue: MIDWAY, city: SF, sets: s('Hostage Situation'), videos: 5, review: true },
  { id: 'sportmode-f8-2026', title: 'RISE Collective presents SPORTMODE', kind: 'show', date: '2026-05-30', sort: '2026-05-30', confidence: 'ticket', venue: 'F8', city: SF, sets: s('SPORTMODE'), review: true },
  { id: 'atliens-block-party-2026', title: 'ATLiens Block Party', kind: 'show', date: '2026-06-13', sort: '2026-06-13', confidence: 'confirmed', venue: MIDWAY, city: SF, sets: s('ATLiens'), videos: 15, review: true },
  { id: 'zeds-dead-discovery-2026', title: 'Zeds Dead', kind: 'show', date: '2026-06-20', sort: '2026-06-20', confidence: 'ticket', venue: 'Discovery Meadow', city: 'San Jose, CA', sets: s('Zeds Dead'), review: true },
  {
    id: 'btsm-kai-wachi-2026',
    title: 'Black Tiger Sex Machine & Kai Wachi Block Party',
    kind: 'show',
    date: '2026-09-04',
    sort: '2026-09-04',
    confidence: 'confirmed',
    venue: MIDWAY,
    city: SF,
    sets: s('Black Tiger Sex Machine', 'Kai Wachi'),
    videos: 3,
    review: true,
  },
  {
    id: 'give-thanks-2026',
    title: 'Give Thanks Festival',
    kind: 'festival',
    date: '2026-11-25',
    sort: '2026-11-25',
    confidence: 'confirmed',
    venue: 'San Jose Convention Center',
    city: 'San Jose, CA',
    sets: [],
    note: 'The Wednesday night. The day’s lineup is still to match.',
    videos: 19,
    review: true,
  },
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

const BAY = new Set([SF, 'San Jose, CA', 'Stanford, CA', 'Mountain View, CA', 'Daly City, CA']);

/** Which chapter a show without a trip belongs to: it has to be in that chapter's city and dates. */
const CHAPTER_CITY: Record<string, (c: Concert) => boolean> = {
  'san-diego-years': (c) => c.city === SD,
  'houston-years': (c) => Boolean(c.city?.endsWith(', TX')),
  'bay-area-growing-up': (c) => BAY.has(c.city ?? ''),
  'bay-area-now': (c) => BAY.has(c.city ?? ''),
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
