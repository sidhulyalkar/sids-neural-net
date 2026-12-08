/**
 * Travel: the places Sid has lived (chapters), the trips he has taken, and day trips, built from
 * his own Google Photos library (dates and places of the photos). See docs/travel.md.
 *
 * Rules:
 * - Every trip and day trip is backed by dated photos. Dates are first and last photo days.
 * - Pins sit on public places (a park, a beach, a town). Home is never pinned: a chapter's pin is
 *   the city or campus, never a street or neighbourhood.
 * - `status: 'draft'` marks a trip whose story Sid has not yet reviewed; the page says so.
 * - Photos with people are allowed (Sid's call), but each is marked `people` so it can be reviewed.
 */

export type PinKind = 'trip' | 'day' | 'home';

export type Stop = {
  name: string;
  lat: number;
  lon: number;
  /** A line about what happened there. */
  note?: string;
};

export type TravelPhoto = {
  src: string;
  thumb: string;
  alt: string;
  width: number;
  height: number;
  date: string;
  /** Who is in it, for Sid's review: just him, or others too. */
  people?: 'sid' | 'group';
  caption?: string;
};

export type TimelineEntry = {
  date: string;
  to?: string;
  title: string;
  text?: string;
  stop?: string;
  /** A page on the site with more, such as an entry in the marine journal. */
  href?: string;
};

type Base = {
  id: string;
  title: string;
  /** A few words for pins and cards. */
  short: string;
  region: string;
  country: string;
  from: string;
  to?: string;
  summary: string;
  photos: TravelPhoto[];
  status: 'draft' | 'ready';
};

export type Trip = Base & {
  kind: 'trip';
  stops: Stop[];
  activities: string[];
  timeline: TimelineEntry[];
  /** Set when the marine encounters page has footage from this trip. */
  marine?: boolean;
};

export type Chapter = Base & {
  kind: 'home';
  stop: Stop;
  /** A first-person journal entry, one string per paragraph. */
  journal?: { title: string; paragraphs: string[]; status: 'draft' | 'published' };
};

export type DayTrip = {
  id: string;
  kind: 'day';
  title: string;
  stop: Stop;
  dates: string[];
  /** The chapter it was a day out from. */
  chapter: string;
  note?: string;
};

/** A photo from public/travel/<page>/, with its thumbnail. */
function photo(page: string) {
  return (
    slug: string,
    date: string,
    width: number,
    height: number,
    alt: string,
    people?: TravelPhoto['people'],
    caption?: string,
  ): TravelPhoto => ({
    src: `/travel/${page}/${slug}.webp`,
    thumb: `/travel/${page}/thumbs/${slug}.webp`,
    alt,
    width,
    height,
    date,
    ...(people ? { people } : {}),
    ...(caption ? { caption } : {}),
  });
}

const sd = photo('san-diego-years');

export const chapters: Chapter[] = [
  {
    id: 'bay-area-growing-up',
    kind: 'home',
    title: 'Growing up in the Bay Area',
    short: 'Bay Area',
    region: 'Santa Clara County, California',
    country: 'United States',
    from: '2015-01-01',
    to: '2016-08-31',
    stop: { name: 'South Bay', lat: 37.25, lon: -121.95 },
    summary: 'High school in the South Bay, the Santa Cruz Mountains on one side and the coast on the other.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'san-diego-years',
    kind: 'home',
    title: 'The San Diego years',
    short: 'San Diego · UCSD',
    region: 'San Diego, California',
    country: 'United States',
    from: '2016-09-01',
    to: '2022-03-31',
    stop: { name: 'UC San Diego, La Jolla', lat: 32.8801, lon: -117.234 },
    summary:
      'Bioengineering at UC San Diego, research at NEATLabs, and five years of friends, sunsets and cliffs between La Jolla and Torrey Pines.',
    photos: [
      sd('geisel-portrait', '2019-04-28', 952, 1272, 'Sid in a shirt and tie in front of Geisel Library', 'sid', 'Geisel Library, the building on every UCSD postcard.'),
      sd('la-jolla-shores', '2017-06-09', 1265, 952, 'A crowd of friends grinning into a selfie on the sand at La Jolla Shores', 'group', 'End of first year at La Jolla Shores.'),
      sd('lab-scope', '2017-04-26', 952, 1272, 'An oscilloscope screen tracing a square wave and a stepped ramp', undefined, 'A bioengineering lab, spring of first year.'),
      sd('spine-model', '2018-01-12', 952, 1272, 'An anatomical model of the human spine and pelvis beside a metre stick', undefined, 'A spine model and a metre stick in the lab.'),
      sd('sun-god-friends', '2018-04-28', 952, 1272, 'Sid in a UC San Diego Tritons tank top with two friends on the field at Sun God', 'group', 'Sun God festival.'),
      sd('cliffs-friends', '2019-04-28', 952, 1272, 'Sid and three friends posing on the bluffs above the ocean', 'group', 'On the bluffs above the Pacific.'),
      sd('sunset-cliffs', '2018-01-20', 952, 1272, 'The sun touching the Pacific horizon under an orange sky', undefined, 'A winter sunset over the Pacific.'),
      sd('torrey-canyon', '2020-05-26', 952, 1272, 'A green canyon opening to the sea, with La Jolla on the far point', undefined, 'A canyon trail down to the water, La Jolla in the distance.'),
      sd('torrey-sunset', '2020-06-18', 952, 1272, 'Sunset over long swell lines below the Torrey Pines cliffs', undefined, 'June 2020, from the Torrey Pines cliffs.'),
    ],
    journal: {
      title: 'Five years by the ocean',
      status: 'draft',
      paragraphs: [
        'I moved to San Diego in the fall of 2016 to study bioengineering at UC San Diego, and I did not expect a place to change me as much as this one did. The campus sits on a mesa above the Pacific, and within a few weeks the walk from Geisel Library to the edge of the Torrey Pines bluffs had become the way I cleared my head.',
        'The coursework was hard in the way good coursework is. I spent long nights in teaching labs coaxing clean waveforms out of circuits, and slowly learned to think about the body as something you could model, build for and measure. Joining NEATLabs gave all of that a direction: research on the brain and the tools we use to understand it, the thread I have followed ever since.',
        'What I remember most, though, are the people. Friends who dragged me to La Jolla Shores at the end of the year, who spent Sun God with me, who climbed the bluffs just to watch the sun go into the water. Chasing sunsets from the cliffs became a habit, and I have more photos of that horizon than of anything else from those years.',
        'Not every stretch was easy, and San Diego is where I learned to look after myself as carefully as I worked. That is part of why the good days there felt so bright. I finished in 2020, in the strangest spring any of us could remember, and spent that June on the same cliffs where it had all started.',
        'I still go back whenever I can. San Diego is where I found my field, my people and the ocean, and most of what I care about now started there.',
      ],
    },
    status: 'draft',
  },
  {
    id: 'houston-years',
    kind: 'home',
    title: 'Houston',
    short: 'Houston',
    region: 'Houston, Texas',
    country: 'United States',
    from: '2022-04-01',
    to: '2023-12-31',
    stop: { name: 'Houston', lat: 29.7604, lon: -95.3698 },
    summary: 'Building neuroscience data pipelines at DataJoint, and finding the green corners of a big Texas city.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'bay-area-now',
    kind: 'home',
    title: 'Back in the Bay',
    short: 'Bay Area',
    region: 'Bay Area & Santa Cruz, California',
    country: 'United States',
    from: '2024-01-01',
    stop: { name: 'Bay Area', lat: 37.25, lon: -121.95 },
    summary: 'Home again: the Santa Cruz coast, redwood trails with Shasta, and independent research.',
    photos: [],
    status: 'draft',
  },
];

export const trips: Trip[] = [
  {
    id: 'canadian-rockies-2016',
    kind: 'trip',
    title: 'The Canadian Rockies',
    short: 'Canadian Rockies',
    region: 'Alberta',
    country: 'Canada',
    from: '2016-06-12',
    to: '2016-06-17',
    stops: [{ name: 'Banff National Park', lat: 51.1784, lon: -115.5708, note: 'A red fox at the roadside' }],
    activities: ['Road trip', 'Wildlife'],
    timeline: [
      { date: '2016-06-12', title: 'Banff National Park', text: 'A red fox, close and curious.' },
      { date: '2016-06-17', title: 'Grizzly country', text: 'A grizzly bear, at a respectful distance.' },
    ],
    summary: 'Mountains, turquoise lakes and the first big wildlife of the photo library: a red fox and a grizzly.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'alaska-2018',
    kind: 'trip',
    title: 'Alaska',
    short: 'Alaska',
    region: 'Southcentral Alaska',
    country: 'United States',
    from: '2018-06-20',
    to: '2018-06-20',
    stops: [{ name: 'Anchorage', lat: 61.2181, lon: -149.9003, note: 'A black bear and its cub' }],
    activities: ['Wildlife'],
    timeline: [{ date: '2018-06-20', title: 'Bears near Anchorage', text: 'An American black bear and a young bear.' }],
    summary: 'Long June light and black bears in the forest.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'big-island-2018',
    kind: 'trip',
    title: 'Hawaiʻi Island',
    short: 'Big Island',
    region: 'Hawaiʻi',
    country: 'United States',
    from: '2018-12-30',
    to: '2018-12-30',
    stops: [{ name: 'Hilo', lat: 19.7241, lon: -155.0868, note: 'A green sea turtle in clear shallows' }],
    activities: ['Snorkeling', 'Beaches'],
    timeline: [{ date: '2018-12-30', title: 'Hilo', text: 'A green sea turtle at Carlsmith Beach and a gold dust day gecko.' }],
    summary: 'Black lava, clear water and a green sea turtle at the end of 2018.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'florida-2019',
    kind: 'trip',
    title: 'South Florida',
    short: 'Everglades & Miami',
    region: 'Florida',
    country: 'United States',
    from: '2019-03-28',
    to: '2019-04-01',
    stops: [
      { name: 'Everglades National Park', lat: 25.2866, lon: -80.8987, note: 'An American alligator' },
      { name: 'Miami', lat: 25.7617, lon: -80.1918, note: 'A black spiny-tailed iguana in Bayfront Park' },
    ],
    activities: ['Wildlife', 'City', 'Music festival'],
    timeline: [
      { date: '2019-03-28', title: 'The Everglades', text: 'An alligator at the water’s edge.' },
      { date: '2019-03-29', to: '2019-03-31', title: 'Ultra Music Festival', text: 'Three days on Virginia Key.' },
      { date: '2019-04-01', title: 'Miami', text: 'A black spiny-tailed iguana basking downtown.' },
    ],
    summary: 'Ultra on Virginia Key, sawgrass and an alligator in the Everglades, and Miami’s wild iguanas.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'glacier-2021',
    kind: 'trip',
    title: 'Glacier National Park',
    short: 'Glacier NP',
    region: 'Montana',
    country: 'United States',
    from: '2021-06-14',
    to: '2021-06-15',
    stops: [
      { name: 'Glacier National Park', lat: 48.7596, lon: -113.787, note: 'A deer and a chipmunk' },
      { name: 'Swan Lake', lat: 47.93, lon: -113.85, note: 'A mountain goat on the rocks' },
    ],
    activities: ['Hiking', 'Wildlife'],
    timeline: [
      { date: '2021-06-14', title: 'Glacier National Park', text: 'A mule deer and a chipmunk on granite.' },
      { date: '2021-06-15', title: 'Swan Lake', text: 'A mountain goat on a rocky slope.' },
    ],
    summary: 'High country in Montana: mountain goats, deer and alpine light.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'arches-2021',
    kind: 'trip',
    title: 'Arches National Park',
    short: 'Arches NP',
    region: 'Utah',
    country: 'United States',
    from: '2021-12-24',
    to: '2021-12-24',
    stops: [{ name: 'Delicate Arch', lat: 38.7436, lon: -109.4993, note: 'A raven posing in front of the arch' }],
    activities: ['Hiking'],
    timeline: [{ date: '2021-12-24', title: 'Delicate Arch', text: 'A common raven on the red sandstone, the arch behind it.' }],
    summary: 'Christmas Eve on red rock, with a raven for company at Delicate Arch.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'colorado-2023',
    kind: 'trip',
    title: 'Rocky Mountain National Park',
    short: 'Rocky Mountain NP',
    region: 'Colorado',
    country: 'United States',
    from: '2023-07-05',
    to: '2023-07-05',
    stops: [{ name: 'Poudre Lake, Rocky Mountain NP', lat: 40.4199, lon: -105.8105, note: 'Elk, a pika and a woolly bear' }],
    activities: ['Hiking', 'Wildlife'],
    timeline: [{ date: '2023-07-05', title: 'Above the treeline', text: 'Elk in the meadows, a pika in the talus.' }],
    summary: 'Tundra, elk herds and a pika calling from the rocks.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'costa-rica-2023',
    kind: 'trip',
    title: 'Costa Rica',
    short: 'Costa Rica',
    region: 'Alajuela & Puntarenas',
    country: 'Costa Rica',
    from: '2023-12-21',
    to: '2023-12-27',
    stops: [
      { name: 'La Fortuna', lat: 10.4679, lon: -84.6427, note: 'Sloths, frogs, a basilisk and a kiskadee' },
      { name: 'Quepos & Manuel Antonio', lat: 9.4319, lon: -84.1617, note: 'A toucan and scarlet macaws' },
    ],
    activities: ['Rainforest', 'Wildlife', 'Night walk'],
    timeline: [
      { date: '2023-12-21', title: 'La Fortuna', text: 'Two sloths, strawberry poison frogs, a green basilisk and, after dark, a red-eyed tree frog.' },
      { date: '2023-12-24', title: 'Crocodiles', text: 'American crocodiles basking on the riverbank.' },
      { date: '2023-12-26', to: '2023-12-27', title: 'The Pacific coast', text: 'A toucan in the canopy and scarlet macaws near Quepos.' },
    ],
    summary: 'A week of rainforest, from the volcano country of La Fortuna to the Pacific coast.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'oahu-2024',
    kind: 'trip',
    title: 'Oʻahu',
    short: 'Oʻahu',
    region: 'Hawaiʻi',
    country: 'United States',
    from: '2024-11-16',
    to: '2024-11-22',
    stops: [{ name: 'Honolulu', lat: 21.3069, lon: -157.8583, note: 'A black-crowned night heron' }],
    activities: ['Beaches', 'Music'],
    timeline: [
      { date: '2024-11-16', title: 'VOLPEVERSE', text: 'Ray Volpe at The Republik.' },
      { date: '2024-11-22', title: 'Honolulu', text: 'A black-crowned night heron.' },
    ],
    summary: 'The windward side of Oʻahu.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'french-polynesia-2024',
    kind: 'trip',
    title: 'Tahiti, Moʻorea & Bora Bora',
    short: 'French Polynesia',
    region: 'Society Islands',
    country: 'French Polynesia',
    from: '2024-12-18',
    to: '2024-12-28',
    // Islands by day from the photos' locations: Papeete market the morning of 20 Dec, Moʻorea
    // to 24 Dec, Bora Bora 25 Dec to the morning of 28 Dec, then Tahiti that afternoon.
    stops: [
      { name: 'Papeete', lat: -17.5388, lon: -149.5674, note: 'Breakfast at the market before the ferry' },
      { name: 'Moʻorea', lat: -17.5388, lon: -149.8295, note: 'A kayak sandbar of stingrays and blacktips, a hawksbill, the swing, Three Coconuts Pass and Mount Rotui' },
      { name: 'Bora Bora', lat: -16.5004, lon: -151.7415, note: 'Manta rays, an eagle ray, a guided sandbar of blacktips, giant clams' },
      { name: 'Tahiti', lat: -17.535, lon: -149.5696, note: 'The pearl museum in Papeete, a waterfall and Point Venus' },
    ],
    activities: ['Snorkeling', 'Kayaking', 'Hiking'],
    timeline: [
      { date: '2024-12-20', title: 'Papeete market', text: 'A crêpe off the griddle and piles of sweet potatoes, before the ferry to Moʻorea.', stop: 'Papeete', href: '/photography/marine#papeete-market' },
      { date: '2024-12-20', to: '2024-12-24', title: 'Moʻorea', text: 'Jagged green peaks around a calm, narrow lagoon.', stop: 'Moʻorea' },
      { date: '2024-12-21', title: 'Stingrays in the lagoon', text: 'Half above the water, half below: palms up top, a stingray on the sand.', stop: 'Moʻorea', href: '/photography/marine#stingray' },
      { date: '2024-12-23', title: 'Kayak to the sandbar', text: 'We paddled out across the lagoon, slid in, and the blacktips and stingrays came to us.', stop: 'Moʻorea', href: '/photography/marine#shark' },
      { date: '2024-12-21', to: '2024-12-24', title: 'A hawksbill', text: 'Tucked into the coral, its shell the same colours as the reef.', stop: 'Moʻorea', href: '/photography/marine#hawksbill_turtle' },
      { date: '2024-12-21', to: '2024-12-24', title: 'The swing and Three Coconuts Pass', text: 'A rope swing over the Opunohu valley, then up to the pass.', stop: 'Moʻorea', href: '/photography/marine#three-coconuts-pass' },
      { date: '2024-12-21', to: '2024-12-24', title: 'Mount Rotui', text: 'A ridge a metre wide in places, with the lagoon laid out below.', stop: 'Moʻorea', href: '/photography/marine#rotui' },
      { date: '2024-12-25', to: '2024-12-28', title: 'Bora Bora', text: 'The same kind of island a few million years older: one eroded peak and a wide lagoon ringed by motu.', stop: 'Bora Bora' },
      { date: '2024-12-26', title: 'An eagle ray', text: 'Right under me, then gone in a couple of wing-beats.', stop: 'Bora Bora', href: '/photography/marine#eagle_ray' },
      { date: '2024-12-27', title: 'Manta rays', text: 'Banking over the coral heads, close enough to fill the frame.', stop: 'Bora Bora', href: '/photography/marine#manta_ray' },
      { date: '2024-12-27', title: 'The guided sandbar', text: 'By boat across the lagoon, blacktips crossing the white sand.', stop: 'Bora Bora', href: '/photography/marine#shark-bora-bora' },
      { date: '2024-12-28', title: 'Tahiti', text: 'The pearl museum in Papeete, a waterfall up a green valley, Point Venus and a black-sand beach.', stop: 'Tahiti', href: '/photography/marine#tahiti' },
    ],
    summary: 'Three islands in ten days: a kayak sandbar of stingrays and blacktips, a hawksbill and two big hikes on Moʻorea, manta and eagle rays in Bora Bora, and black pearls in Papeete.',
    photos: [],
    status: 'draft',
    marine: true,
  },
  {
    id: 'st-louis-2025',
    kind: 'trip',
    title: 'St. Louis',
    short: 'St. Louis',
    region: 'Missouri',
    country: 'United States',
    from: '2025-06-01',
    to: '2025-06-01',
    stops: [{ name: 'St. Louis', lat: 38.627, lon: -90.1994, note: 'A northern cardinal and a mallard' }],
    activities: ['City'],
    timeline: [{ date: '2025-06-01', title: 'St. Louis', text: 'A northern cardinal, red against the green.' }],
    summary: 'A Midwestern June, with a cardinal for the bird list.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'los-cabos-2025',
    kind: 'trip',
    title: 'Los Cabos',
    short: 'Los Cabos',
    region: 'Baja California Sur',
    country: 'Mexico',
    from: '2025-12-20',
    to: '2025-12-25',
    stops: [
      { name: 'Cabo San Lucas', lat: 22.8905, lon: -109.9167, note: 'Humpbacks and a blue whale from the boat' },
      { name: 'San José del Cabo', lat: 23.0631, lon: -109.7024, note: 'Tide pools and urchins' },
    ],
    activities: ['Whale watching', 'Snorkeling', 'Tide pools'],
    timeline: [
      { date: '2025-12-20', title: 'San José del Cabo', text: 'Long-spined urchins in the tide pools.' },
      { date: '2025-12-21', title: 'Whale morning', text: 'Humpbacks all around the boat, then a rare blue whale. Sea lions in the marina.', href: '/photography/marine#blue_whale' },
      { date: '2025-12-25', title: 'Christmas on the rocks', text: 'Sally Lightfoot crabs and a young Cape spiny-tailed iguana.' },
    ],
    summary: 'Humpbacks everywhere, a blue whale, and Christmas on the rocks with Sally Lightfoot crabs.',
    photos: [],
    status: 'draft',
    marine: true,
  },
  {
    id: 'vietnam-2026',
    kind: 'trip',
    title: 'Vietnam',
    short: 'Ho Chi Minh City',
    region: 'Ho Chi Minh City',
    country: 'Vietnam',
    from: '2026-04-01',
    to: '2026-04-30',
    stops: [{ name: 'Ho Chi Minh City', lat: 10.8231, lon: 106.6297, note: 'Zebra doves on Nguyễn Huệ' }],
    activities: ['City', 'Food'],
    timeline: [{ date: '2026-04-14', title: 'Nguyễn Huệ walking street', text: 'Zebra doves underfoot.' }],
    summary: 'Saigon in April: street food, scooters and more than three hundred photos.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'edc-las-vegas-2019',
    kind: 'trip',
    title: 'EDC Las Vegas',
    short: 'EDC Las Vegas',
    region: 'Nevada',
    country: 'United States',
    from: '2019-05-17',
    to: '2019-05-19',
    stops: [{ name: 'Las Vegas Motor Speedway', lat: 36.2722, lon: -115.0107, note: 'Electric Daisy Carnival' }],
    activities: ['Music festival'],
    timeline: [{ date: '2019-05-17', to: '2019-05-19', title: 'Electric Daisy Carnival', text: 'Three nights under the lights at the speedway.' }],
    summary: 'A desert weekend at Electric Daisy Carnival.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'washington-2019',
    kind: 'trip',
    title: 'Olympic Peninsula & Mount Rainier',
    short: 'Washington',
    region: 'Washington',
    country: 'United States',
    from: '2019-06-20',
    to: '2019-06-24',
    stops: [
      { name: 'Port Angeles', lat: 48.1181, lon: -123.4307, note: 'Gateway to Olympic National Park' },
      { name: 'Mount Rainier (Ashford)', lat: 46.7587, lon: -122.0298, note: 'The road into Mount Rainier' },
    ],
    activities: ['Hiking', 'Road trip'],
    timeline: [
      { date: '2019-06-20', title: 'Port Angeles', text: 'The Olympic Peninsula.' },
      { date: '2019-06-22', to: '2019-06-24', title: 'Mount Rainier', text: 'South to Ashford and the mountain.' },
    ],
    summary: 'The Pacific Northwest in early summer: the Olympic Peninsula, then Mount Rainier.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'death-valley-2019',
    kind: 'trip',
    title: 'Death Valley',
    short: 'Death Valley NP',
    region: 'California',
    country: 'United States',
    from: '2019-12-24',
    to: '2019-12-26',
    stops: [{ name: 'Death Valley National Park', lat: 36.4617, lon: -116.8669, note: 'Christmas at Furnace Creek' }],
    activities: ['Hiking', 'Desert'],
    timeline: [{ date: '2019-12-24', to: '2019-12-26', title: 'Death Valley', text: 'Christmas in the desert around Furnace Creek.' }],
    summary: 'Christmas in the lowest, driest corner of the country.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'chicago-2021',
    kind: 'trip',
    title: 'Chicago',
    short: 'Chicago',
    region: 'Illinois',
    country: 'United States',
    from: '2021-07-27',
    to: '2021-07-27',
    stops: [{ name: 'Chicago', lat: 41.8781, lon: -87.6298 }],
    activities: ['City'],
    timeline: [{ date: '2021-07-27', title: 'Chicago' }],
    summary: 'A summer visit to Chicago.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'new-york-2023',
    kind: 'trip',
    title: 'New York',
    short: 'New York',
    region: 'New York',
    country: 'United States',
    from: '2023-06-10',
    to: '2023-06-11',
    stops: [
      { name: 'Flushing Meadows Corona Park', lat: 40.7397, lon: -73.8408, note: 'Queens' },
      { name: 'Brooklyn Mirage', lat: 40.7114, lon: -73.9272, note: 'Excision, Space Laces, LAYZ' },
    ],
    activities: ['City', 'Music'],
    timeline: [
      { date: '2023-06-10', title: 'Queens', text: 'Flushing Meadows Corona Park.' },
      { date: '2023-06-11', title: 'Excision at the Brooklyn Mirage', text: 'With Space Laces, LAYZ, Stoned Level and Drinkurwater.' },
    ],
    summary: 'A June weekend in New York, ending with Excision at the Brooklyn Mirage.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'new-york-2023-labor-day',
    kind: 'trip',
    title: 'Electric Zoo, New York',
    short: 'Electric Zoo',
    region: 'New York',
    country: 'United States',
    from: '2023-09-02',
    to: '2023-09-03',
    stops: [{ name: 'Randall’s Island Park', lat: 40.7932, lon: -73.9213, note: 'Electric Zoo: Hyperspace' }],
    activities: ['Music festival', 'City'],
    timeline: [
      { date: '2023-09-02', title: 'Electric Zoo, Saturday', text: 'Alison Wonderland, NGHTMRE and Zedd, after a long wait at the gates.' },
      { date: '2023-09-03', title: 'Electric Zoo, Sunday', text: 'Tiësto, 3LAU and Zeds Dead b2b GRiZ to close.' },
    ],
    summary: 'Labor Day weekend at Electric Zoo on Randall’s Island.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'tahoe-2026',
    kind: 'trip',
    title: 'Lake Tahoe',
    short: 'Lake Tahoe',
    region: 'California & Nevada',
    country: 'United States',
    from: '2026-03-09',
    to: '2026-03-11',
    stops: [
      { name: 'Eldorado National Forest', lat: 38.78, lon: -120.4, note: 'Over the Sierra on Highway 50' },
      { name: 'Incline Village', lat: 39.2513, lon: -119.9727, note: 'The north shore of the lake' },
    ],
    activities: ['Snow', 'Road trip'],
    timeline: [
      { date: '2026-03-09', title: 'Over the Sierra', text: 'Snow through Eldorado National Forest.' },
      { date: '2026-03-10', to: '2026-03-11', title: 'North shore', text: 'Incline Village and the lake.' },
    ],
    summary: 'A late-winter run over the Sierra to Lake Tahoe’s north shore.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'yosemite-2016',
    kind: 'trip',
    title: 'Yosemite Valley',
    short: 'Yosemite',
    region: 'California',
    country: 'United States',
    from: '2016-02-15',
    to: '2016-02-15',
    stops: [
      { name: 'Yosemite Valley', lat: 37.7456, lon: -119.5936, note: 'Winter in the valley' },
    ],
    activities: ['Hiking', 'Snow'],
    timeline: [
      { date: '2016-02-15', title: 'Yosemite Valley', text: 'Granite walls in February.' },
    ],
    summary: 'A winter day among the granite walls of Yosemite Valley.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'mammoth-2017',
    kind: 'trip',
    title: 'Mammoth Lakes',
    short: 'Mammoth',
    region: 'California',
    country: 'United States',
    from: '2017-08-06',
    to: '2017-08-07',
    stops: [
      { name: 'Mammoth Lakes', lat: 37.6485, lon: -118.9721, note: 'The Eastern Sierra in summer' },
    ],
    activities: ['Hiking', 'Lakes'],
    timeline: [
      { date: '2017-08-06', to: '2017-08-07', title: 'Mammoth Lakes', text: 'High-country lakes on the east side of the Sierra.' },
    ],
    summary: 'Summer in the Eastern Sierra around Mammoth Lakes.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'india-2017',
    kind: 'trip',
    title: 'Pune',
    short: 'Pune',
    region: 'Maharashtra',
    country: 'India',
    from: '2017-09-05',
    to: '2017-09-08',
    stops: [
      { name: 'Pune', lat: 18.5204, lon: 73.8567, note: 'Family' },
    ],
    activities: ['Family'],
    timeline: [
      { date: '2017-09-05', to: '2017-09-08', title: 'Pune', text: 'Time with family before the school year.' },
    ],
    summary: 'Back to Pune to see family, just before the school year began.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'los-angeles-2021',
    kind: 'trip',
    title: 'Los Angeles',
    short: 'Los Angeles',
    region: 'California',
    country: 'United States',
    from: '2021-09-25',
    to: '2021-09-26',
    stops: [
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
    ],
    activities: ['Music'],
    timeline: [
      { date: '2021-09-25', to: '2021-09-26', title: 'Los Angeles' },
    ],
    summary: 'A September weekend in Los Angeles, for MitiS at the Hollywood Palladium.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'los-angeles-2022',
    kind: 'trip',
    title: 'Los Angeles',
    short: 'Los Angeles',
    region: 'California',
    country: 'United States',
    from: '2022-03-12',
    to: '2022-03-13',
    stops: [
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
    ],
    activities: ['Music'],
    timeline: [
      { date: '2022-03-12', title: 'Sentiment Tour', text: 'Said the Sky, Trivecta, Kaivon and Midnight Kids at Grand Park.' },
    ],
    summary: 'Said the Sky’s Sentiment Tour under the downtown towers at Grand Park.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'san-diego-2023',
    kind: 'trip',
    title: 'Back in San Diego',
    short: 'San Diego',
    region: 'California',
    country: 'United States',
    from: '2023-07-28',
    to: '2023-07-30',
    stops: [{ name: 'San Diego', lat: 32.7157, lon: -117.1611 }],
    activities: ['Music'],
    timeline: [
      { date: '2023-07-28', title: 'ATLiens at Nova', text: 'Bassrush presents ATLiens, with Felmax.' },
      { date: '2023-07-29', title: 'Cash Cash at Nova' },
      { date: '2023-07-28', to: '2023-07-30', title: 'Snails at Bloom', text: 'Snails and Pixel Terror, in the old Bassmnt room.' },
    ],
    summary: 'A summer weekend back in San Diego: ATLiens and Cash Cash at Nova, and Snails at Bloom.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'los-angeles-2023',
    kind: 'trip',
    title: 'Los Angeles',
    short: 'Los Angeles',
    region: 'California',
    country: 'United States',
    from: '2023-08-26',
    to: '2023-08-26',
    stops: [
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
    ],
    activities: ['Music'],
    timeline: [
      { date: '2023-08-26', title: 'A Better World', text: 'SLANDER’s biggest headline show, at the LA Convention Center.' },
    ],
    summary: 'SLANDER presents A Better World, with Dabin, William Black b2b Trivecta and IMANU.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'los-angeles-2024',
    kind: 'trip',
    title: 'Los Angeles',
    short: 'Los Angeles',
    region: 'California',
    country: 'United States',
    from: '2024-05-04',
    to: '2024-05-05',
    stops: [
      { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
    ],
    activities: ['City'],
    timeline: [
      { date: '2024-05-04', to: '2024-05-05', title: 'Los Angeles' },
    ],
    summary: 'A May weekend in Los Angeles.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'palm-springs-2024',
    kind: 'trip',
    title: 'Palm Springs',
    short: 'Palm Springs',
    region: 'California',
    country: 'United States',
    from: '2024-06-22',
    to: '2024-06-22',
    stops: [
      { name: 'Palm Springs', lat: 33.8303, lon: -116.5453, note: 'Desert summer' },
    ],
    activities: ['Desert'],
    timeline: [
      { date: '2024-06-22', title: 'Palm Springs', text: 'Summer heat in the Coachella Valley.' },
    ],
    summary: 'A summer day in the desert at Palm Springs.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'austin-2024',
    kind: 'trip',
    title: 'Austin',
    short: 'Austin',
    region: 'Texas',
    country: 'United States',
    from: '2024-07-12',
    to: '2024-07-14',
    stops: [
      { name: 'Austin', lat: 30.2672, lon: -97.7431, note: 'A cousin’s bachelor party' },
    ],
    activities: ['Celebration', 'City'],
    timeline: [
      { date: '2024-07-12', to: '2024-07-14', title: 'Austin', text: 'My cousin’s bachelor party.' },
    ],
    summary: 'Three days in Austin for my cousin’s bachelor party.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'india-2025',
    kind: 'trip',
    title: 'Pune & Mumbai',
    short: 'India',
    region: 'Maharashtra',
    country: 'India',
    from: '2025-03-14',
    to: '2025-03-20',
    stops: [
      { name: 'Pune', lat: 18.5204, lon: 73.8567, note: 'Family' },
      { name: 'Mumbai', lat: 19.076, lon: 72.8777, note: 'Two days in the city' },
    ],
    activities: ['Family', 'City'],
    timeline: [
      { date: '2025-03-14', to: '2025-03-15', title: 'Pune' },
      { date: '2025-03-16', to: '2025-03-17', title: 'Mumbai' },
      { date: '2025-03-18', to: '2025-03-20', title: 'Back to Pune' },
    ],
    summary: 'A week in Maharashtra: family in Pune and a stretch in Mumbai.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'singapore-2025',
    kind: 'trip',
    title: 'Singapore',
    short: 'Singapore',
    region: 'Singapore',
    country: 'Singapore',
    from: '2025-03-21',
    to: '2025-03-22',
    stops: [
      { name: 'Singapore', lat: 1.2834, lon: 103.8607, note: 'A stop on the way home' },
    ],
    activities: ['City'],
    timeline: [
      { date: '2025-03-21', to: '2025-03-22', title: 'Singapore', text: 'A short stop on the way home from India.' },
    ],
    summary: 'A few days in Singapore on the way home from India.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'countdown-nye-2022',
    kind: 'trip',
    title: 'Countdown NYE',
    short: 'Countdown NYE',
    region: 'Southern California',
    country: 'United States',
    from: '2022-12-30',
    to: '2022-12-31',
    stops: [{ name: 'NOS Events Center, San Bernardino', lat: 34.0874, lon: -117.2629, note: 'Countdown NYE' }],
    activities: ['Music festival'],
    timeline: [{ date: '2022-12-30', to: '2022-12-31', title: 'Countdown NYE', text: 'Two nights into 2023: Zedd, Galantis, SLANDER b2b Sullivan King and Bloodsport.' }],
    summary: 'Ringing in 2023 at Countdown in San Bernardino.',
    photos: [],
    status: 'draft',
  },
  {
    id: 'give-thanks-2023',
    kind: 'trip',
    title: 'Give Thanks, Cow Palace',
    short: 'Give Thanks',
    region: 'Bay Area',
    country: 'United States',
    from: '2023-11-22',
    to: '2023-11-23',
    stops: [{ name: 'Cow Palace, Daly City', lat: 37.7069, lon: -122.4194, note: 'Give Thanks Festival' }],
    activities: ['Music festival'],
    timeline: [{ date: '2023-11-22', title: 'Give Thanks Festival', text: 'Subtronics, Wooli, Bear Grillz b2b Riot Ten and Level Up on Thanksgiving eve.' }],
    summary: 'Give Thanks at the Cow Palace on Thanksgiving eve.',
    photos: [],
    status: 'draft',
  },
];

export const dayTrips: DayTrip[] = [
  {
    id: 'point-reyes-2017',
    kind: 'day',
    title: 'Point Reyes',
    stop: { name: 'Point Reyes National Seashore', lat: 38.0694, lon: -122.8069 },
    dates: ['2017-12-29'],
    chapter: 'san-diego-years',
    note: 'A gray fox in the brush.',
  },
  {
    id: 'torrey-pines',
    kind: 'day',
    title: 'Torrey Pines',
    stop: { name: 'Torrey Pines State Natural Reserve', lat: 32.9206, lon: -117.2536 },
    dates: ['2017-04-26', '2018-04-28', '2023-08-01', '2024-08-02'],
    chapter: 'san-diego-years',
    note: 'Sandstone cliffs, sunsets and a favourite climb above the Pacific.',
  },
  {
    id: 'monterey-tide-pools',
    kind: 'day',
    title: 'Monterey Bay tide pools',
    stop: { name: 'Monterey Bay', lat: 36.62, lon: -121.9 },
    dates: ['2024-12-15', '2025-01-12', '2025-09-25', '2025-12-06', '2026-01-02'],
    chapter: 'bay-area-now',
    note: 'Low-tide walks: an octopus, nudibranchs, anemones and sea stars.',
  },
  {
    id: 'mendocino-2025',
    kind: 'day',
    title: 'Mendocino Headlands',
    stop: { name: 'Mendocino Headlands State Park', lat: 39.306, lon: -123.803 },
    dates: ['2025-06-14'],
    chapter: 'bay-area-now',
    note: 'A black oystercatcher on the dark rocks.',
  },
  {
    id: 'memorial-park-houston',
    kind: 'day',
    title: 'Memorial Park',
    stop: { name: 'Memorial Park, Houston', lat: 29.7647, lon: -95.4383 },
    dates: ['2022-12-03'],
    chapter: 'houston-years',
    note: 'A bullfrog and a red-eared slider in the bayou ponds.',
  },
  {
    id: 'big-sur-2021',
    kind: 'day',
    title: 'Big Sur',
    stop: { name: 'Big Sur coast', lat: 36.2704, lon: -121.8081 },
    dates: ['2021-09-04'],
    chapter: 'san-diego-years',
    note: 'Highway 1 along the Big Sur coast.',
  },
  {
    id: 'baytown-2022',
    kind: 'day',
    title: 'Baytown',
    stop: { name: 'Baytown, Texas', lat: 29.7355, lon: -94.9774 },
    dates: ['2022-10-30'],
    chapter: 'houston-years',
    note: 'Freaky Deaky at Houston Raceway: Illenium, Subtronics, Gryffin and more.',
  },
  {
    id: 'ocean-beach-sf',
    kind: 'day',
    title: 'Ocean Beach tide pools',
    stop: { name: 'Ocean Beach, San Francisco', lat: 37.7594, lon: -122.5107 },
    dates: ['2024-10-01'],
    chapter: 'bay-area-now',
    note: 'Low tide at the north end of Ocean Beach.',
  },
  {
    id: 'marin-headlands-2025',
    kind: 'day',
    title: 'Marin Headlands',
    stop: { name: 'Marin Headlands', lat: 37.8324, lon: -122.4996 },
    dates: ['2025-02-15'],
    chapter: 'bay-area-now',
    note: 'The Golden Gate from the north side.',
  },
  {
    id: 'davenport-2025',
    kind: 'day',
    title: 'Davenport coast',
    stop: { name: 'Davenport', lat: 37.0119, lon: -122.1925 },
    dates: ['2025-04-12'],
    chapter: 'bay-area-now',
    note: 'Bluffs north of Santa Cruz.',
  },
  {
    id: 'pacifica-2025',
    kind: 'day',
    title: 'Pacifica',
    stop: { name: 'Pacifica', lat: 37.6138, lon: -122.4869 },
    dates: ['2025-04-19'],
    chapter: 'bay-area-now',
  },
];

const byDate = <T extends { from: string }>(a: T, b: T) => a.from.localeCompare(b.from);

export function allTrips(): Trip[] {
  return [...trips].sort(byDate);
}

export function allChapters(): Chapter[] {
  return [...chapters].sort(byDate);
}

export function findPage(id: string): Trip | Chapter | undefined {
  return trips.find((t) => t.id === id) ?? chapters.find((c) => c.id === id);
}

/** The trip a dated photo belongs to, if any. */
export function tripFor(date: string): Trip | undefined {
  return trips.find((t) => date >= t.from && date <= (t.to ?? t.from));
}

/** Where Sid lived on a date: the chapter, unless he was on a trip. */
export function chapterFor(date: string): Chapter | undefined {
  return chapters.find((c) => date >= c.from && (!c.to || date <= c.to));
}

export function dayTripsOf(chapterId: string): DayTrip[] {
  return dayTrips.filter((d) => d.chapter === chapterId);
}

/** The trips before and after one, for reading the story in order. */
export function neighbours(id: string): { prev?: Trip; next?: Trip } {
  const list = allTrips();
  const i = list.findIndex((t) => t.id === id);
  return i < 0 ? {} : { prev: list[i - 1], next: list[i + 1] };
}

export type GlobePin = {
  id: string;
  kind: PinKind;
  label: string;
  sub: string;
  lat: number;
  lon: number;
  href: string;
};

const year = (d: string) => d.slice(0, 4);
const span = (from: string, to?: string) => (to && year(to) !== year(from) ? `${year(from)}–${year(to)}` : to ? year(from) : `${year(from)}–now`);

export function globePins(): GlobePin[] {
  return [
    ...chapters.map((c) => ({
      id: c.id,
      kind: 'home' as const,
      label: c.short,
      sub: `Lived here · ${span(c.from, c.to)}`,
      lat: c.stop.lat,
      lon: c.stop.lon,
      href: `/travel/${c.id}`,
    })),
    ...trips.flatMap((t) =>
      t.stops.map((s, i) => ({
        id: `${t.id}#${i}`,
        kind: 'trip' as const,
        label: s.name,
        sub: `${t.title} · ${year(t.from)}`,
        lat: s.lat,
        lon: s.lon,
        href: `/travel/${t.id}`,
      })),
    ),
    ...dayTrips.map((d) => ({
      id: d.id,
      kind: 'day' as const,
      label: d.title,
      sub: `Day trip · ${d.dates.length > 1 ? `${d.dates.length} visits` : year(d.dates[0])}`,
      lat: d.stop.lat,
      lon: d.stop.lon,
      href: `/travel/${d.chapter}#day-${d.id}`,
    })),
  ];
}

export function travelStats() {
  const countries = new Set([...trips, ...chapters].map((t) => t.country));
  return { trips: trips.length, dayTrips: dayTrips.length, countries: countries.size, homes: chapters.length };
}
