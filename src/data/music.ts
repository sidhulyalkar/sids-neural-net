/**
 * What Sid listens to, from his public SoundCloud profile, joined to the shows in src/data/concerts.ts.
 *
 * Read on 2026-12-02 from soundcloud.com/sidharth-hulyalkar: 656 liked tracks (of 666; ten are no longer
 * available), and his playlists. Sid OK'd showing his likes and playlist names on the site; one playlist is
 * left out at his request. Profile links are kept only where the account uploading the track is clearly the
 * artist's own; everything else links to a search, so no link guesses at an account. See docs/music.md.
 */

import { artistIndex, artistKey, concerts, type ArtistEntry, type Concert } from './concerts';

export const SC = 'https://soundcloud.com';
export const soundcloud = { profile: `${SC}/sidharth-hulyalkar`, likes: 666, read: '2026-12-02' };

export const scUrl = (path: string) => `${SC}${path}`;
export const scSearch = (name: string) => `${SC}/search/people?q=${encodeURIComponent(name)}`;
export const spotifySearch = (name: string) => `https://open.spotify.com/search/${encodeURIComponent(name)}/artists`;
/** SoundCloud's embeddable player for one track or playlist. */
export const scEmbed = (path: string, autoplay = false) =>
  `https://w.soundcloud.com/player/?url=${encodeURIComponent(scUrl(path))}&color=%2366e3ff&auto_play=${autoplay}&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false`;

/** Likes by the year each track was posted (a close stand-in for when Sid found it: his likes run in that order). */
export type TasteYear = {
  year: number;
  likes: number;
  /** Tagged dubstep by the uploader. */
  dubstep: number;
  /** Melodic by title or artist: remixes of songs, future bass, Illenium, Said the Sky, Seven Lions and the like. */
  melodic: number;
  /** Mixes, live sets and numbered series rather than single tracks. */
  sets: number;
};

export const tasteByYear: TasteYear[] = [
  { year: 2016, likes: 11, dubstep: 0, melodic: 8, sets: 8 },
  { year: 2017, likes: 29, dubstep: 8, melodic: 12, sets: 19 },
  { year: 2018, likes: 25, dubstep: 2, melodic: 11, sets: 14 },
  { year: 2019, likes: 45, dubstep: 10, melodic: 12, sets: 31 },
  { year: 2020, likes: 43, dubstep: 11, melodic: 5, sets: 25 },
  { year: 2021, likes: 51, dubstep: 20, melodic: 5, sets: 34 },
  { year: 2022, likes: 49, dubstep: 23, melodic: 8, sets: 31 },
  { year: 2023, likes: 48, dubstep: 31, melodic: 4, sets: 26 },
  { year: 2024, likes: 83, dubstep: 47, melodic: 4, sets: 47 },
  { year: 2025, likes: 145, dubstep: 79, melodic: 7, sets: 96 },
  { year: 2026, likes: 115, dubstep: 67, melodic: 5, sets: 73 },
];

export type Track = { path: string; title: string; by: string };
export type ArtistLink = {
  /** The artist's own SoundCloud account, when one of Sid's likes was uploaded by it. */
  profile?: string;
  /** A track Sid liked by or featuring the artist. */
  track?: Track;
  /** How many of Sid's likes are by or name the artist. */
  likes: number;
};

const t = (path: string, by: string, title: string): Track => ({ path, by, title });

/** Keyed by the artist name as it appears in concerts.ts. */
export const artistLinks: Record<string, ArtistLink> = {
  Illenium: { profile: '/illeniumofficial', likes: 29, track: t('/illeniumofficial/nirvana-something-in-the-way-illenium-remix', 'ILLENIUM', 'Nirvana - Something In The Way (ILLENIUM Remix)') },
  Subtronics: { profile: '/subtronics', likes: 33, track: t('/subtronics/backbone-subtronics-bootleg', 'Subtronics', 'Backbone (Subtronics Bootleg)') },
  'Ray Volpe': { profile: '/rayvolpemusic', likes: 8, track: t('/rayvolpemusic/bass-from-amsterdam', 'Ray Volpe', 'Bass From Amsterdam') },
  SLANDER: { profile: '/slanderofficial', likes: 7, track: t('/slanderofficial/dont-leave-heaven-trap-edit', 'SLANDER', 'Don’t Leave (SLANDER Heaven Trap Edit)') },
  Trivecta: { profile: '/trivectamusic', likes: 4, track: t('/trivectamusic/illenium-fractures-trivecta-remix', 'Trivecta', 'Illenium - Fractures (Trivecta Remix)') },
  Galantis: { likes: 1, track: t('/illeniumofficial/galantis-gold-dust-illenium-remix-1', 'ILLENIUM', 'Galantis - Gold Dust (Illenium Remix)') },
  'Kai Wachi': { likes: 1, track: t('/illicit402/subtronics-sullivan-king-ray-volpe-laser-beam-scream-saver-gigachad-illicit-mashup', 'illicit', 'Subtronics, Sullivan King, Kai Wachi, Ray Volpe mashup') },
  LAYZ: { profile: '/layzdubz', likes: 2, track: t('/layzdubz/back-to-hell-mix', 'LAYZ', 'Back to Hell Mix') },
  'Riot Ten': { likes: 1, track: t('/wavywubs/riot-ten-x-deadlyft-x-wavy-railbreaker-gainz-wavy-mashup', 'Wavy~', 'Riot Ten x Deadlyft - Railbreaker Gainz (Wavy~ Mashup)') },
  'Zeds Dead': { likes: 6, track: t('/deadbeatsrecords/378-deadbeats-radio-with-zeds', 'Deadbeats', 'Deadbeats Radio #378 with Zeds Dead') },
  'Barely Alive': { profile: '/barelyalive', likes: 1, track: t('/barelyalive/overdrivemix', 'BARELY ALIVE', 'Overdrive: Brostep Mix') },
  Blanke: { profile: '/blankemusicau', likes: 8, track: t('/blankemusicau/carmada-ready-for-it-feat-tribes-blanke-remix', 'Blanke', 'Carmada - Ready For It (Blanke Remix)') },
  Crankdat: { profile: '/crankdatmusic', likes: 6, track: t('/crankdatmusic/sets/remix-machine-vol-3', 'Crankdat', 'Remix Machine Mixtape Vol. 3') },
  GorillaT: { profile: '/gorillat', likes: 5, track: t('/gorillat/sets/gorilla-tapes-volume-1', 'GorillaT', 'GorillaTapes Vol. 1') },
  'Level Up': { profile: '/levelup999', likes: 4, track: t('/levelup999/level-up-final-boss-mix', 'LEVEL UP', 'Final Boss Mix') },
  NGHTMRE: { likes: 3, track: t('/woolimusic/nghtmre-holdin-on-wooli-remix-ft-danny-win', 'Wooli', 'NGHTMRE - Holdin’ On To Me (Wooli Remix)') },
  ODESZA: { likes: 2, track: t('/dennettofficial/00758507-10a9-42c5-abc7-c48257d2d086', 'DENNETT', 'ODESZA - Bloom (DENNETT Remix)') },
  'Said the Sky': { likes: 3, track: t('/officialsenza/emotionsicknessremix', 'SENZA', 'Said the Sky - Emotion Sickness (SENZA x echoD Remix)') },
  'Space Laces': { likes: 1, track: t('/awontan/illenium-excision-space-laces-more-crawl-outta-love-x-throwin-elbows-awon-edit', 'AWON', 'Crawl Outta Love x Throwin’ Elbows (AWON Edit)') },
  'Stoned Level': { profile: '/stonedlevel', likes: 3, track: t('/stonedlevel/dubstep-discussion-vol-2', 'Stoned Level', 'Dubstep Discussion Vol. 2') },
  'Sullivan King': { profile: '/sullivankingmusic', likes: 2, track: t('/sullivankingmusic/lost-lands-2025-full-set', 'Sullivan King', 'Lost Lands 2025 (Full Set)') },
  Tiësto: { likes: 1, track: t('/alleycvt/secretsflip', 'ALLEYCVT', 'Tiësto & KSHMR - Secrets (ALLEYCVT Flip)') },
  Vanic: { profile: '/djvanic', likes: 8, track: t('/djvanic/jkyl-hyde-sensory-session-vanic-remix', 'VANIC', 'Jkyl & Hyde - Sensory Session (Vanic Remix)') },
  'Virtual Riot': { profile: '/virtual-riot', likes: 4, track: t('/virtual-riot/virtual-riot-purple-dragons-dragons-vipfree-download', 'Virtual Riot', 'Purple Dragons (Dragons VIP)') },
  'William Black': { profile: '/williamblack', likes: 3, track: t('/williamblack/flux-pavilion-matthew-koma-emotional-william-black-remix-nest-hq-premiere', 'William Black', 'Flux Pavilion & Matthew Koma - Emotional (William Black Remix)') },
  Wooli: { profile: '/woolimusic', likes: 14, track: t('/woolimusic/slbflip', 'Wooli', 'SVDDEN DEATH - SLB (Wooli Flip)') },
  '3LAU': { profile: '/justin3lau', likes: 3, track: t('/justin3lau/ultra2019', '3LAU', '3LAU @ Ultra 2019 (90 songs in 90 min)') },
  Audien: { likes: 1, track: t('/yookiemusic/3lau-audien-hot-water-yookie-remix-1', 'YOOKiE', '3LAU & Audien - Hot Water (YOOKiE Remix)') },
  YOOKiE: { likes: 1, track: t('/yookiemusic/3lau-audien-hot-water-yookie-remix-1', 'YOOKiE', '3LAU & Audien - Hot Water (YOOKiE Remix)') },
  'Boogie T': { likes: 1, track: t('/eklypseofficialmusic/boogie-t-x-izzy-vadim-psych', 'EKLYPSE', 'Boogie T x Izzy Vadim - Psych (EKLYPSE x Zouth Remix)') },
  'Boombox Cartel': { likes: 1, track: t('/raxzo/boombox-cartel-live-edc-las-vegas-2019', 'XionNero', 'Boombox Cartel Live @ EDC Las Vegas 2019') },
  Chassi: { profile: '/chassimusic', likes: 5, track: t('/chassimusic/2025lostlands', 'Chassi', '2025 Lost Lands Set') },
  Cyclops: { profile: '/officialcyclops', likes: 4, track: t('/officialcyclops/cyclops-lost-lands-2025', 'CYCLOPS', 'CYCLOPS @ Lost Lands 2025') },
  Deucez: { profile: '/deucez_music', likes: 1, track: t('/deucez_music/deucez-at-subsidialost-lands-2025', 'DEUCEZ', 'Deucez at Subsidia, Lost Lands 2025') },
  Drinkurwater: { profile: '/itsdrinkurwater', likes: 5, track: t('/itsdrinkurwater/drinkurwater-live-ll-25', 'DRINKURWATER', 'Live @ Lost Lands 2025 (Crater)') },
  echoD: { likes: 1, track: t('/officialsenza/emotionsicknessremix', 'SENZA', 'Said the Sky - Emotion Sickness (SENZA x echoD Remix)') },
  Ekali: { profile: '/ekalimusic', likes: 1, track: t('/ekalimusic/awakening-mix7', 'Ekali', 'Awakening - Mix.7') },
  Eliminate: { likes: 1, track: t('/disciple/walkawaypaperskiesremix', 'Disciple', 'Eliminate - Walk Away (Paper Skies Remix)') },
  Emorfik: { profile: '/emorfik', likes: 3, track: t('/emorfik/emorfik-lost-lands-2025', 'Emorfik', 'Emorfik Lost Lands 2025') },
  Felmax: { profile: '/felmax', likes: 2, track: t('/felmax/k5', 'FELMAX', 'Kaioken V: Final Bout (2026 Showcase Mix)') },
  'G-Eazy': { likes: 1, track: t('/undsclsd/g-eazy-eazy-vanic-remix', 'Undisclosed', 'G-Eazy - Eazy (Vanic Remix)') },
  Ghastly: { likes: 1, track: t('/pixelterrorbass/we-might-fall-remix', 'PIXEL TERROR', 'Ghastly - We Might Fall (Pixel Terror Remix)') },
  GRiZ: { profile: '/griz', likes: 4, track: t('/griz/sets/flip-service-volume-1', 'GRiZ', 'GRiZ + Wooli - Flip Service Volume 1') },
  Hairitage: { profile: '/hairitage', likes: 1, track: t('/hairitage/hairitage-the-crater-lost-lands-2025', 'Hairitage', 'Hairitage @ The Crater, Lost Lands 2025') },
  HEYZ: { profile: '/heyzmsc', likes: 11, track: t('/heyzmsc/heyzd-and-confused-vol-2-live', 'HEYZ', 'HEYZ’D And Confused Vol. 2 (Live from Electric Forest)') },
  "Hi I'm Ghost": { profile: '/hiimghostsound', likes: 5, track: t('/hiimghostsound/sets/i-3-dubstep-vol-1', "Hi I'm Ghost", 'I <3 Dubstep Vol. 1') },
  'Hostage Situation': { profile: '/the-hostage-situation', likes: 3, track: t('/the-hostage-situation/george-michael-careless-1', 'Hostage Situation', 'George Michael - Careless Whisper (Taken Hostage)') },
  Kaivon: { profile: '/kaivonmusic', likes: 1, track: t('/kaivonmusic/lana-del-rey-dark-paradise-kaivon-remix-7', 'KAIVON', 'Lana Del Rey - Dark Paradise (Kaivon Remix)') },
  Kompany: { profile: '/kompanymusic', likes: 3, track: t('/kompanymusic/lostlands26', 'Kompany', 'Kompany @ Lost Lands 2026 (Full Live Set)') },
  'Louis the Child': { profile: '/louisthechild', likes: 2, track: t('/louisthechild/compass', 'Louis The Child', 'Zella Day - Compass (Louis The Child Remix)') },
  Marshmello: { likes: 5, track: t('/rayvolpemusic/ritual', 'Ray Volpe', 'Marshmello - Ritual ft. Wrabel (Ray Volpe Remix)') },
  'Martin Garrix': { likes: 1, track: t('/shitty-unreleased/tremor-marauda-edit', 'Shitty Unreleased', 'Dimitri Vegas, Martin Garrix, Like Mike - Tremor (MARAUDA Edit)') },
  Muerte: { profile: '/muerteisdead', likes: 1, track: t('/muerteisdead/sounds-of-death-vol5', 'MUERTE', 'Sounds of Death Vol. 5') },
  'Pixel Terror': { profile: '/pixelterrorbass', likes: 12, track: t('/pixelterrorbass/pixel-terror-treats-7', 'PIXEL TERROR', 'Pixel Terror Treats Vol. 7') },
  QUIX: { profile: '/quixofficial', likes: 1, track: t('/quixofficial/the-lakeman-dining-room-set-unreleased-music', 'QUIX', 'The Lakeman Dining Room Set') },
  'RL Grime': { profile: '/rlgrime', likes: 12, track: t('/rlgrime/halloween-xiii', 'RL Grime', 'Halloween XIII: The End') },
  Ruvlo: { profile: '/ruvlo', likes: 5, track: t('/ruvlo/ontheradar', 'RUVLO', 'On The Radar DJ Set') },
  Samplifire: { profile: '/samplifire', likes: 2, track: t('/samplifire/samplifire-full-2025-ll-set-1', 'Samplifire', 'Live at Lost Lands 2025, The Crater') },
  Senza: { profile: '/officialsenza', likes: 1, track: t('/officialsenza/emotionsicknessremix', 'SENZA', 'Said the Sky - Emotion Sickness (SENZA x echoD Remix)') },
  'Seven Lions': { likes: 7, track: t('/awontan/cry-bangers-mix-vol1-illenium-x-excision-x-seven-lions-more', 'AWON', 'Cry Bangers Mix Vol. 1') },
  'Two Friends': { likes: 8, track: t('/bigbootiemix/bb20', 'Two Friends', 'Big Bootie Mix, Volume 20') },
  Tynan: { profile: '/tynanofficial', likes: 3, track: t('/tynanofficial/lostlands2026', 'TYNAN', 'TYNAN Lost Lands 2026') },
  WonkyWilla: { profile: '/wonkywilla', likes: 2, track: t('/wonkywilla/insomniac-x-wonkywilla-spooky-sessions-mix', 'WonkyWilla', 'Spooky Sessions w/ Insomniac Radio') },
  YDG: { profile: '/itsydg', likes: 2, track: t('/itsydg/ydgeforest2025', 'YDG', 'YDG Live @ Electric Forest 2025') },
  Yetep: { profile: '/imyetep', likes: 1, track: t('/imyetep/y-mix-series-vol-2-lucid-dream', 'yetep', 'Mix Series Vol. 2: Lucid Dream') },
  Reaper: { profile: '/reapernoises', likes: 3, track: t('/reapernoises/griztronics', 'REAPER', 'GRiZ & Subtronics - Griztronics (Reaper Remix)') },
};

/** Uploaders Sid has liked most, seen live or not. */
export const mostLiked: { name: string; likes: number; profile?: string }[] = [
  { name: 'Jkyl & Hyde', likes: 15, profile: '/jkylxhyde' },
  { name: 'Tape B', likes: 13 },
  { name: 'Make it Bump', likes: 11 },
  { name: 'HEYZ', likes: 10, profile: '/heyzmsc' },
  { name: 'Subtronics', likes: 10, profile: '/subtronics' },
  { name: 'CELO', likes: 9 },
  { name: 'Pixel Terror', likes: 8, profile: '/pixelterrorbass' },
  { name: 'DENNETT', likes: 7, profile: '/dennettofficial' },
  { name: 'Renaux', likes: 7 },
  { name: 'ELUSID', likes: 7, profile: '/elusidmusic' },
  { name: 'RL Grime', likes: 7, profile: '/rlgrime' },
  { name: 'NESZLO', likes: 7, profile: '/neszlo' },
];

/** Recordings Sid liked of nights he was at. */
export const setRecordings: { concert: string; track: Track; note?: string }[] = [
  { concert: 'edc-2019', track: t('/nafees-el-dictator-heuwdini/illenium-edc-las-vegas-2019-live', 'NHeuwdini', 'ILLENIUM, EDC Las Vegas 2019 (live)') },
  { concert: 'edc-2019', track: t('/raxzo/boombox-cartel-live-edc-las-vegas-2019', 'XionNero', 'Boombox Cartel Live @ EDC Las Vegas 2019') },
  { concert: 'edc-2019', track: t('/slanderofficial/edc2019', 'SLANDER', 'SLANDER @ EDC Las Vegas 2019'), note: 'from the same weekend' },
  { concert: 'ultra-2019', track: t('/justin3lau/ultra2019', '3LAU', '3LAU @ Ultra 2019 (90 songs in 90 min)'), note: 'from the same weekend' },
  { concert: 'alchemy-2019', track: t('/wavywubs/alchemy-tour-pregame', 'Wavy~', 'HeadBangers & HeartBreakers [Alchemy Tour Pregame]'), note: 'the pregame' },
];

export type Crate = {
  id: string;
  name: string;
  path: string;
  tracks: number;
  /** Most-added uploaders, with how many of their tracks are in the crate. */
  top: [string, number][];
  picks: Track[];
  /** Draft liner note written from the crate's contents, for Sid to edit. */
  note: string;
};

export const crates: Crate[] = [
  {
    id: 'beta-stimmy',
    name: 'beta stimmy',
    path: '/sidharth-hulyalkar/sets/beta-stimmy',
    tracks: 499,
    top: [['Virtual Riot', 7], ['Wooli', 6], ['ILLENIUM', 5], ['William Black', 5], ['VLCN', 5], ['Slooze', 5]],
    picks: [
      t('/illeniumofficial/odesza-always-this-late-illenium-remix-1', 'ILLENIUM', 'ODESZA - Always This Late (Illenium Remix)'),
      t('/illeniumofficial/the-kite-string-tangle-given-the-chance-illenium-remix-1', 'ILLENIUM', 'The Kite String Tangle - Given The Chance (Illenium Remix)'),
      t('/illeniumofficial/phoebe-ryan-mine-illenium-remix', 'ILLENIUM', 'Phoebe Ryan - Mine (Illenium Remix)'),
    ],
    note: 'The first crate and the biggest. It starts with Illenium remixes from the San Diego years and grows into Virtual Riot, Wooli and William Black: melodic bass that learned to hit harder.',
  },
  {
    id: 'mel-odius',
    name: 'mel odius',
    path: '/sidharth-hulyalkar/sets/melodius',
    tracks: 86,
    top: [['WHALES', 19], ['STAR SEED', 7], ['BONKERS', 4], ['BLOOM', 3]],
    picks: [
      t('/whalesfm/firefiles-remix', 'WHALES', 'Owl City - Fireflies (WHALES Remix)'),
      t('/whalesfm/poetic-justice-remix', 'WHALES', 'Kendrick Lamar - Poetic Justice (WHALES Remix)'),
      t('/griz/dont-believe-it-griz-remix-extended', 'GRiZ', 'Don’t Believe It (GRiZ Remix, Extended)'),
    ],
    note: 'Songs everyone knows, rebuilt with bass underneath. Owl City, Kendrick, Kesha, Paramore. WHALES made almost a quarter of it.',
  },
  {
    id: 'duble-wubs',
    name: 'duble wubs',
    path: '/sidharth-hulyalkar/sets/duble-wubs',
    tracks: 499,
    top: [['GRiZ', 11], ['DENNETT', 10], ['OSSIEN', 8], ['Richard Finger', 8], ['Pax Impera', 7], ['Ghost Lotus', 6]],
    picks: [
      t('/frosty_wubs/ready-or-not', 'Frosty', 'Fugees - Ready or Not (Frosty Flip)'),
      t('/mochamusic11/aerosmith-sweet-emotion-mocha-flip', 'Mocha', 'Aerosmith - Sweet Emotion (Mocha Flip)'),
      t('/zingaraa/doechii-denial-is-a-river-zingara-flip', 'Zingara', 'Doechii - DENIAL IS A RIVER (Zingara Flip)'),
    ],
    note: 'Groove first. Hip-hop, funk and rock classics flipped into bouncy, half-time bass: Fugees, Aerosmith, Doechii, Drake.',
  },
  {
    id: 'wubble-bass',
    name: 'wubble bass',
    path: '/sidharth-hulyalkar/sets/wubble-bass',
    tracks: 499,
    top: [['Tape B', 32], ['DENNETT', 10], ['Steller', 6], ['DirtySnatcha', 6], ['PapaJay', 5], ['Jaenga', 5]],
    picks: [
      t('/jkylxhyde/kenya-grace-strangersjkyl-hyde-redo', 'Jkyl & Hyde', 'Kenya Grace - Strangers (Jkyl & Hyde Redo)'),
      t('/levity_music/levity-flip-it-justin-jay-x-don-jamal-remix', 'Levity', 'Levity - Flip It (Justin Jay x Don Jamal Remix)'),
      t('/itsydg/ydg-diamond', 'YDG', 'YDG - Diamond'),
    ],
    note: 'Where most of my listening lives now, and Tape B has more tracks in it than anyone. Wonky, swung, a little ridiculous, and always moving.',
  },
  {
    id: 'funky-filth',
    name: 'funky filth',
    path: '/sidharth-hulyalkar/sets/filthy-funk',
    tracks: 141,
    top: [['Nikademis', 7], ['CYCLOPS', 6], ['DEUCEZ', 4], ['Jkyl & Hyde', 4], ['ELUSID', 4], ['GorillaT', 3]],
    picks: [
      t('/nikademismusic/losing-it-nikademis-flip', 'Nikademis', 'Fisher - Losing It (Nikademis Flip)'),
      t('/blankemusicau/madeon-imperium-blanke-flip', 'Blanke', 'Madeon - Imperium (Blanke Flip)'),
      t('/vlcnmusic/griztronics-abducted', 'VLCN', 'Griztronics (Abducted by VLCN)'),
    ],
    note: 'House and festival anthems turned inside out by the heavier side: Fisher, Madeon and Swedish House Mafia through Nikademis, Blanke and VLCN.',
  },
  {
    id: 'redtarnation',
    name: 'Redtarnation',
    path: '/sidharth-hulyalkar/sets/redtarnation',
    tracks: 198,
    top: [['Phrva', 7], ['Ascension', 6], ['WHZLY', 6], ['XAEBOR', 5], ['RJ WLKR', 5], ['BRUER', 4]],
    picks: [
      t('/advmbombmusic/hisnameisjesus', 'ADVM BOMB', 'TYNAN - His Name Is (ADVM BOMB Remix)'),
      t('/milano/eprom-zeke-beats-humanoid-20-milano-edit-ft-lyny', 'Milano', 'Eprom & Zeke Beats - Humanoid 2.0 (Milano Edit)'),
      t('/blvnkspvce2/doctor-p-sweet-shop-blvnkspvce-lazer-shop-edit', 'BLVNKSPVCE', 'Doctor P - Sweet Shop (BLVNKSPVCE Lazer Shop Edit)'),
    ],
    note: 'The deep end. Small producers, darker and stranger sound design, the tracks I dig for rather than find.',
  },
  {
    id: 'ebdbdnb',
    name: 'EBDBDnB',
    path: '/sidharth-hulyalkar/sets/drum-bass-kit',
    tracks: 48,
    top: [['REAPER', 3], ['Wooli', 3], ['RIOT', 3], ['Slooze', 2], ['Nikademis', 2], ['Levity', 2]],
    picks: [
      t('/reapernoises/griztronics', 'REAPER', 'GRiZ & Subtronics - Griztronics (Reaper Remix)'),
      t('/reapernoises/shelter-rmx', 'REAPER', 'Porter Robinson & Madeon - Shelter (Reaper Remix)'),
      t('/sloozemusic/helix-slooze-flip', 'Slooze', 'Flume - Helix (Slooze Flip)'),
    ],
    note: 'Drum & bass, mostly from bass producers stepping over. Reaper turning Shelter and Griztronics into DnB is the whole idea.',
  },
  {
    id: 'os-dub',
    name: 'os dub',
    path: '/sidharth-hulyalkar/sets/os-dub',
    tracks: 5,
    top: [['Zomboy', 3], ['Ray Volpe', 1], ['Pixel Terror', 1]],
    picks: [t('/zomboy/hadouken-parasite-skism-zomboy', 'Zomboy', 'Hadouken - Parasite (SKisM & Zomboy Remix)'), t('/rayvolpemusic/skull-island-vip', 'Ray Volpe', 'Skull Island VIP')],
    note: 'Old-school dubstep. Five tracks, mostly Zomboy, kept for when I want the 2012 sound.',
  },
  {
    id: 'ho-use',
    name: 'ho use',
    path: '/sidharth-hulyalkar/sets/ho-use',
    tracks: 2,
    top: [['ANT (US)', 1], ['LICK', 1]],
    picks: [t('/iamlick/kate-bush-runnin-up-that-hill-lick-techno-remix', 'LICK', 'Kate Bush - Running Up That Hill (LICK Techno Remix)')],
    note: 'The house crate, two tracks in. A start.',
  },
];

/** Lost Lands sets among the likes; Sid has not been to Lost Lands. */
export const lostLandsLikes = 68;

// ---------------------------------------------------------------- joins

export function linksFor(name: string): ArtistLink & { soundcloud: string; spotify: string; verified: boolean } {
  const l = artistLinks[name] ?? { likes: 0 };
  return {
    ...l,
    soundcloud: l.profile ? scUrl(l.profile) : scSearch(name),
    spotify: spotifySearch(name),
    verified: Boolean(l.profile),
  };
}

export type PosterTier = { size: 'headline' | 'second' | 'third' | 'rest'; artists: ArtistEntry[] };

/** The lineup poster: billed by times seen, then by how much Sid listens to them. */
export function posterTiers(list: Concert[] = concerts): PosterTier[] {
  const all = artistIndex(list).filter((a) => !/^(Bloodsport|Gud Vibrations)$/.test(a.name));
  const score = (a: ArtistEntry) => a.shows.length * 100 + (artistLinks[a.name]?.likes ?? 0);
  const sorted = [...all].sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
  const by = (min: number, max = Infinity) => sorted.filter((a) => a.shows.length >= min && a.shows.length < max);
  return [
    { size: 'headline', artists: by(5) },
    { size: 'second', artists: by(4, 5) },
    { size: 'third', artists: by(2, 4) },
    { size: 'rest', artists: by(1, 2) },
  ];
}

const CLUBS = new Set(['Stereo Live', '9PM Music Venue', 'Nova SD', 'RISE Rooftop', 'SOMA', 'Bassmnt', 'The Midway', 'Purple Hippo at NDC', 'Bloom (the old Bassmnt)']);

/** Artists Sid saw in a club before he saw them on a festival or arena bill. */
export function smallRoomToBigStage(list: Concert[] = concerts) {
  const out: { artist: string; first: Concert; later: Concert }[] = [];
  for (const a of artistIndex(list)) {
    const shows = [...a.shows].sort((x, y) => x.sort.localeCompare(y.sort));
    const first = shows.find((c) => c.venue && CLUBS.has(c.venue) && !c.review);
    const later = first && shows.find((c) => c.sort > first.sort && c.kind === 'festival');
    if (first && later) out.push({ artist: a.name, first, later });
  }
  return out;
}

/** Artists Sid listens to most and hasn't seen live yet. */
export function mostLikedNotSeen(list: Concert[] = concerts) {
  const seen = new Set(artistIndex(list).map((a) => artistKey(a.name)));
  return mostLiked.filter((m) => !seen.has(artistKey(m.name)));
}

export function tasteSummary() {
  const first = tasteByYear[0];
  const last = tasteByYear.at(-1)!;
  const total = tasteByYear.reduce((s, y) => s + y.likes, 0);
  return {
    total,
    melodicThen: Math.round((first.melodic / first.likes) * 100),
    melodicNow: Math.round((last.melodic / last.likes) * 100),
    dubstepThen: Math.round((first.dubstep / first.likes) * 100),
    dubstepNow: Math.round((last.dubstep / last.likes) * 100),
    setsShare: Math.round((tasteByYear.reduce((s, y) => s + y.sets, 0) / total) * 100),
    crateTracks: crates.reduce((s, c) => s + c.tracks, 0),
    fullCrates: crates.filter((c) => c.tracks >= 499).length,
  };
}
