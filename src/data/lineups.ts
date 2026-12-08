/**
 * One festival lineup per year of Sid's listening, from his Spotify Wrapped, the songs he added to his
 * library that year, and the shows he went to. Each year has its own flyer theme. See docs/lineups.md.
 */

import { artistKey, concerts, concertYear, type Concert } from './concerts';
import { linksFor } from './music';
import { libraryYears, playlists, wrapped, wrappedPlaylists, type Playlist } from './spotify';

export type Tier = 'headline' | 'second' | 'third' | 'under';

export type LineupArtist = {
  key: string;
  name: string;
  /** Spotify artist id. */
  spotify: string;
  tier: Tier;
  /** A song of theirs from that year: the best-ranked Wrapped song, else one added that year. */
  trackId?: string;
  trackTitle?: string;
  /** Rank of their best song in that year's Wrapped top 100. */
  wrappedRank?: number;
  /** Songs of theirs in that year's Wrapped top 100. */
  wrappedSongs?: number;
  /** First year they entered the library. */
  isNew: boolean;
  /** Shows that year where Sid saw them. */
  live: { id: string; title: string }[];
  soundcloud?: string;
};

export type Theme = {
  /** The festival's name: the year's sound crossed with something else Sid was into. */
  name: string;
  /** What the year was, in a word or two (the flyer's subtitle). */
  vibe: string;
  /** The pun, explained in one line. */
  nod: string;
  /** What the year sounded like, for the caption. */
  tagline: string;
  bg: string;
  ink: string;
  accent: string;
  /** Pattern drawn behind the lineup. */
  art: 'tape' | 'road' | 'sunset' | 'mainstage' | 'sunrise' | 'aurora' | 'stream' | 'return' | 'heat' | 'toxic' | 'wonk' | 'wobble' | 'now';
  font: 'grotesk' | 'serif' | 'mono' | 'condensed' | 'rounded';
};

export const THEMES: Record<number, Theme> = {
  2014: { name: 'Stoppage Time Tapes', vibe: 'Mixtape', nod: 'Hip-hop mixtapes for the minutes after the ninetieth.', tagline: 'Lil Wayne, A$AP Rocky and Kanye, with Tiësto and Avicii sneaking in.', bg: '#efe4c8', ink: '#1d1a16', accent: '#e2552d', art: 'tape', font: 'condensed' },
  2015: { name: 'Escape Velocity', vibe: 'Driving', nod: 'A playlist called Physics and one called Driving, the same year. This is where they meet.', tagline: 'A playlist called Driving and a car full of Drake, A$AP and Fetty Wap.', bg: '#1a0f1f', ink: '#ffe3c2', accent: '#ff7a59', art: 'road', font: 'grotesk' },
  2016: { name: 'Photosynthesis', vibe: 'Summer16', nod: 'Summer light turned into energy, right before bioengineering in San Diego.', tagline: 'Watsky and Vince Staples, then The Chainsmokers and Flume, then off to college.', bg: '#0d1b2a', ink: '#fdf0d5', accent: '#ff9f68', art: 'sunset', font: 'rounded' },
  2017: { name: 'Action Potential', vibe: 'Main stage', nod: 'Main-stage drops work like neurons: nothing, nothing, then everything fires.', tagline: 'The first full year in San Diego. Marshmello, Kygo, R3HAB: big rooms and big drops.', bg: '#06101f', ink: '#ffffff', accent: '#3ad1ff', art: 'mainstage', font: 'condensed' },
  2018: { name: 'Cochlea', vibe: 'Awake', nod: 'The spiral in your ear that turns sound into signal. This year every name sits on one.', tagline: 'Gryffin and Lucas & Steve, and Illenium’s Awake tour at Bill Graham.', bg: '#160c1c', ink: '#fbe8ff', accent: '#f6a6c1', art: 'sunrise', font: 'serif' },
  2019: { name: 'Synesthesia', vibe: 'Ascend', nod: 'The year melodic bass started arriving as colour.', tagline: 'The melodic year. Illenium nine times in the top 100, Ultra, EDC and the Ascend tour.', bg: '#050a1a', ink: '#e8f6ff', accent: '#7ef0d0', art: 'aurora', font: 'rounded' },
  2020: { name: 'Epoch Zero', vibe: 'Livestream', nod: 'Training on headphones alone, one epoch at a time, waiting for a dance floor.', tagline: 'Almost no shows. Trivecta, Egzod and ROY KNOX through headphones, and Subtronics creeping in.', bg: '#08070f', ink: '#d9d5ff', accent: '#a78bfa', art: 'stream', font: 'mono' },
  2021: { name: 'First Chair', vibe: 'Return', nod: 'The first lift of the morning, or the first night back on a dance floor.', tagline: 'Illenium and William Black on repeat, and MitiS at the Hollywood Palladium.', bg: '#161616', ink: '#f2f2f2', accent: '#ffd400', art: 'return', font: 'serif' },
  2022: { name: 'Fourth Down Meltdown', vibe: 'Stereo Live', nod: 'Going for it on fourth down in Houston: the year the bass went all in.', tagline: 'Houston and Stereo Live. Trivecta still topped Wrapped, but Subtronics took over the library.', bg: '#3b0a57', ink: '#ffe9c2', accent: '#ff8a00', art: 'heat', font: 'condensed' },
  2023: { name: 'Abyssal Zone', vibe: 'Riddim', nod: 'The deepest, heaviest water there is. Riddim from below four thousand metres.', tagline: 'The heaviest year. Mox Jade on top of Wrapped, Kompany and Teminite all over the library, and Electric Zoo.', bg: '#060b05', ink: '#eaffd9', accent: '#b6ff3b', art: 'toxic', font: 'mono' },
  2024: { name: 'Proof of Wonk', vibe: 'Wonk', nod: 'Consensus reached by swing, funk and wobble, back in the Bay.', tagline: 'Back in the Bay. Subtronics and Afinity on top, with GRiZ and Tape B pulling toward funk and wonk.', bg: '#fdf0d5', ink: '#5a2d0c', accent: '#ff5a36', art: 'wonk', font: 'rounded' },
  2025: { name: 'Whale Song Wobble', vibe: 'Wobbleland', nod: 'Blue whales off Cabo, bass at the Cow Palace. Both felt in the chest.', tagline: 'HEYZ and DENNETT at the top of Wrapped, and two days at the Cow Palace.', bg: '#f4efe3', ink: '#0b5fa5', accent: '#ff48b0', art: 'wobble', font: 'grotesk' },
  2026: { name: 'Hidden Test Set', vibe: 'Now', nod: 'The year nobody has scored yet.', tagline: 'TYNAN, Capochino, Tape B, TVBOO. Still being written.', bg: '#efefea', ink: '#111111', accent: '#ff3b00', art: 'now', font: 'mono' },
};

/** The series every yearly festival belongs to. */
export const SERIES = 'Auditory Cortex';

export const LINEUP_YEARS = Object.keys(THEMES).map(Number);

/**
 * A custom mix per year, generated by Spotify's AI playlist tool (2026-12-07) from each year's mood and
 * bill. Spotify names them itself; they live in Sid's account and start private.
 */
export const SPOTIFY_MIXES: Record<number, { id: string; name: string }> = {
  2014: { id: '5T2fjhfS3ovr2BWrKb2Zkk', name: 'Stoppage Time Tapes: 2014 Hip-Hop EDM' },
  2015: { id: '0xLAd8IFZnhRgdbmXB1k3x', name: 'Escape Velocity: 2015 Late Night Drive' },
  2016: { id: '1HmSnlFCHng5W3kdTuDPBm', name: '2016 Golden Hour Sunset Hip Hop To Future Bass' },
  2017: { id: '6GJJKL6ezaEop9nxeXQ8cJ', name: '2017 Big Room Festival Bangers' },
  2018: { id: '4lGghwMXRnaUpc6h4MqyVI', name: 'Euphoric Melodic House 2018' },
  2019: { id: '021wNv8pbR9GTKdYMFSord', name: 'Synesthesia: Colourful Melodic Bass Anthems' },
  2020: { id: '16yMgs2GbjyVafXD9D3FRl', name: 'Epoch Zero: Lockdown Melodic Dubstep' },
  2021: { id: '6SFU6Hh6PcgoHeGPWsk6WX', name: 'First Chair Uplifting Mix' },
  2022: { id: '4CHMhgJQH2zI0wojnNIHS9', name: 'Fourth Down Meltdown' },
  2023: { id: '6BEMLSu91gJCfCGLWpcmlH', name: 'Abyssal Zone Deepest Heaviest Year' },
  2024: { id: '6sqlLG2zE9eWweNlDPOEAF', name: 'Proof of Wonk: Funky 70s Bass' },
  2025: { id: '2AwNDPskKfq9qfGu9VPlr6', name: 'Whale Song Wobble' },
  2026: { id: '1Xe6JLhfGqZNhDYovFpiXq', name: '2026 Experimental Bass Forward' },
};

/** Playlists Sid made to prep for a show, joined to that show. */
export const PREP: { playlist: string; concert: string }[] = [
  { playlist: '7dp5ZLaOwwZZHh4mjPWIkv', concert: 'edc-2019' },
  { playlist: '7ElinI3CMVD7MK7Ygi26vW', concert: 'countdown-2022' },
  { playlist: '79WQBVmrr6RJAViak3FUHZ', concert: 'excision-mirage-2023' },
  { playlist: '58d6l9MgX53tEVZPcXGTif', concert: 'ezoo-2023' },
  { playlist: '4kCzUpfGcjc9EKaateNHdB', concert: 'cyclops-desert-2025' },
  { playlist: '0uY4dQBCvFGBcXQf8qUeIf', concert: 'wobbleland-2025' },
];

const SIZES: [Tier, number][] = [
  ['headline', 3],
  ['second', 6],
  ['third', 10],
  ['under', 14],
];

function liveThatYear(year: number) {
  const map = new Map<string, Concert[]>();
  for (const c of concerts) {
    if (Number(concertYear(c)) !== year) continue;
    const names = new Set<string>();
    for (const s of [...c.sets, ...(c.days ?? []).flatMap((d) => d.sets)]) {
      for (const part of [s.name, ...s.name.split(/\s+b2b\s+/i), ...(s.members ?? [])]) names.add(artistKey(part));
    }
    for (const n of names) map.set(n, [...(map.get(n) ?? []), c]);
  }
  return map;
}

export type Lineup = {
  year: number;
  theme: Theme;
  tiers: { tier: Tier; artists: LineupArtist[] }[];
  stats: { adds: number; newArtists: number; shows: number; wrappedTop?: { title: string; artist: string; trackId: string } };
  wrappedPlaylist?: string;
  /** Spotify's AI mix for the year. */
  mix?: { id: string; name: string };
  prep: { playlist: Playlist; concert: Concert }[];
  /** Playlists I started that year (my crates), biggest first. */
  crates: Playlist[];
  sources: ('wrapped' | 'library' | 'shows')[];
};

/**
 * Billing: Wrapped (what he actually played most) carries 65% where it exists, songs added that year 35%.
 * Years without a Wrapped (2014–2016, 2026) bill from the library alone.
 */
export function lineupFor(year: number): Lineup {
  const w = wrapped[year] ?? [];
  const lib = libraryYears[year]?.artists ?? [];
  const live = liveThatYear(year);
  const maxW = Math.max(1, ...w.map((a) => wScore(a)));
  const maxL = Math.max(1, ...lib.map((a) => a.score));
  const merged = new Map<string, { name: string; id: string; score: number; w?: (typeof w)[number]; l?: (typeof lib)[number] }>();
  for (const a of w) merged.set(a.id, { name: a.name, id: a.id, score: (w.length ? 0.65 : 1) * (wScore(a) / maxW), w: a });
  for (const a of lib) {
    const m = merged.get(a.id) ?? { name: a.name, id: a.id, score: 0 };
    m.score += (w.length ? 0.35 : 1) * (a.score / maxL);
    m.l = a;
    merged.set(a.id, m);
  }
  const ranked = [...merged.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const tiers: Lineup['tiers'] = [];
  let i = 0;
  for (const [tier, n] of SIZES) {
    const artists = ranked.slice(i, i + n).map((m) => {
      const shows = live.get(artistKey(m.name)) ?? [];
      const sc = linksFor(display(m.name));
      return {
        key: `${year}-${m.id}`,
        name: display(m.name),
        spotify: m.id,
        tier,
        trackId: m.w?.trackId ?? m.l?.trackId,
        trackTitle: m.w?.track,
        wrappedRank: m.w?.best,
        wrappedSongs: m.w?.songs,
        isNew: Boolean(m.l?.isNew),
        live: shows.map((c) => ({ id: c.id, title: c.title })),
        soundcloud: sc.verified ? sc.soundcloud : undefined,
      };
    });
    if (artists.length) tiers.push({ tier, artists });
    i += n;
  }
  const top = w.length ? [...w].sort((a, b) => a.best - b.best)[0] : undefined;
  const prep = PREP.flatMap((p) => {
    const playlist = playlists.find((x) => x.id === p.playlist);
    const concert = concerts.find((c) => c.id === p.concert);
    return playlist && concert && Number(concertYear(concert)) === year ? [{ playlist, concert }] : [];
  });
  const sources: Lineup['sources'] = [];
  if (w.length) sources.push('wrapped');
  if (lib.length) sources.push('library');
  if (live.size) sources.push('shows');
  return {
    year,
    theme: THEMES[year],
    tiers,
    stats: {
      adds: libraryYears[year]?.adds ?? 0,
      newArtists: lib.filter((a) => a.isNew).length,
      shows: concerts.filter((c) => Number(concertYear(c)) === year).length,
      wrappedTop: top ? { title: top.track, artist: display(top.name), trackId: top.trackId } : undefined,
    },
    wrappedPlaylist: wrappedPlaylists[year],
    mix: SPOTIFY_MIXES[year],
    prep,
    crates: playlists.filter((p) => p.from === year && p.id !== 'liked' && !/^tmp\b/i.test(p.name)).sort((a, b) => b.tracks - a.tracks),
    sources,
  };
}

/** Wrapped weight: more songs in the top 100 and a better best rank both count. */
function wScore(a: { songs: number; best: number }) {
  return a.songs + (101 - a.best) / 40;
}

/** Spotify's all-caps house styles, written the way the rest of the site writes them. */
function display(name: string) {
  const fix: Record<string, string> = { ILLENIUM: 'Illenium', 'BARELY ALIVE': 'Barely Alive', DRINKURWATER: 'Drinkurwater', 'Said The Sky': 'Said the Sky', Heyz: 'HEYZ', Dennett: 'DENNETT', TYNAN: 'Tynan', 'Kill The Noise': 'Kill the Noise' };
  return fix[name] ?? name;
}

export const lineups = (): Lineup[] => LINEUP_YEARS.map(lineupFor);

export const spotifyArtistUrl = (id: string) => `https://open.spotify.com/artist/${id}`;
export const spotifyPlaylistUrl = (id: string) => `https://open.spotify.com/playlist/${id}`;
export const spotifyTrackEmbed = (id: string) => `https://open.spotify.com/embed/track/${id}?utm_source=generator&theme=0`;
