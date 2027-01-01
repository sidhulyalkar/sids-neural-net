/**
 * How each year's flyer is set: typeface, lettering effect, lineup layout and print texture.
 * Each style borrows from a real lineage of club and festival poster design (see `lineage`),
 * then bends it around that year's listening. Fonts are self-hosted (fontsource) and loaded
 * only on /lineups via ./poster-fonts.css.
 */

export type Effect = 'marker' | 'neon' | 'sunset' | 'extrude' | 'halo' | 'carnival' | 'glitch' | 'stencil' | 'melt' | 'slime' | 'groovy' | 'riso' | 'plain';
export type Layout = 'jcard' | 'outrun' | 'graded' | 'marquee' | 'spiral' | 'ring' | 'stream' | 'grid' | 'fillmore' | 'blocks' | 'groovy' | 'riso' | 'swiss';
export type Texture = 'paper' | 'scanlines' | 'grain' | 'halftone' | 'none';

export type PosterStyle = {
  /** The poster tradition this flyer is after, said plainly on the flyer. */
  lineage: string;
  hero: { family: string; weight?: number; italic?: boolean; upper?: boolean; tracking?: string; effect: Effect };
  body: { family: string; weight?: number; italic?: boolean; upper?: boolean; tracking?: string };
  layout: Layout;
  texture: Texture;
  /** Extra inks beyond the theme's bg / ink / accent, for gradients and overprints. */
  inks: [string, string, string];
  /** Optional full background (gradient) behind the art. */
  backdrop?: string;
};

const MARKER = '"Permanent Marker", "Marker Felt", cursive';
const COURIER = '"Courier Prime", "Courier New", monospace';
const MONOTON = 'Monoton, var(--font-geist-sans), sans-serif';
const UNBOUNDED = '"Unbounded Variable", var(--font-geist-sans), sans-serif';
const YELLOWTAIL = 'Yellowtail, "Brush Script MT", cursive';
const SHOULDERS = '"Big Shoulders Display Variable", "Arial Narrow", sans-serif';
const BUNGEE_SHADE = '"Bungee Shade", Bungee, sans-serif';
const BUNGEE = 'Bungee, var(--font-geist-sans), sans-serif';
const FRAUNCES = '"Fraunces Variable", Georgia, serif';
const TILT = '"Tilt Neon", var(--font-geist-sans), sans-serif';
const VT = 'VT323, var(--font-geist-mono), monospace';
const BAGEL = '"Bagel Fat One", var(--font-geist-sans), sans-serif';
const PIRATA = '"Pirata One", "UnifrakturCook", serif';
const CAPRASIMO = 'Caprasimo, "Cooper Black", Georgia, serif';
const GLUTEN = '"Gluten Variable", ui-rounded, sans-serif';

export const POSTER: Record<number, PosterStyle> = {
  2014: {
    lineage: 'After 90s UK rave flyers and the hand-labelled cassette J-card',
    hero: { family: MARKER, effect: 'marker' },
    body: { family: COURIER, weight: 700, upper: true, tracking: '0.02em' },
    layout: 'jcard',
    texture: 'paper',
    inks: ['#d9a441', '#e2552d', '#2f6f8f'],
  },
  2015: {
    lineage: 'After 80s outrun flyers: laser grids, chrome and a road to the horizon',
    hero: { family: MONOTON, upper: true, tracking: '0.04em', effect: 'neon' },
    body: { family: UNBOUNDED, weight: 700, upper: true, tracking: '0.01em' },
    layout: 'outrun',
    texture: 'scanlines',
    inks: ['#ff7a59', '#ff3cac', '#2bd2ff'],
    backdrop: 'linear-gradient(180deg,#1a0f1f 0%,#2a1036 48%,#4a1638 62%,#1a0f1f 100%)',
  },
  2016: {
    lineage: 'After Coachella’s ombré sunset posters and their graded type, unchanged since 2003',
    hero: { family: YELLOWTAIL, effect: 'sunset' },
    body: { family: SHOULDERS, weight: 800, upper: true, tracking: '0.02em' },
    layout: 'graded',
    texture: 'grain',
    inks: ['#ff9f68', '#ff5e7e', '#ffd36e'],
    backdrop: 'linear-gradient(180deg,#0d1b2a 0%,#25335a 40%,#7a3d6b 68%,#e0705a 88%,#ffb36b 100%)',
  },
  2017: {
    lineage: 'After superclub main-stage maximalism: marquee bulbs and 3D shadow type',
    hero: { family: BUNGEE_SHADE, effect: 'extrude' },
    body: { family: BUNGEE, upper: true },
    layout: 'marquee',
    texture: 'none',
    inks: ['#3ad1ff', '#ff3cac', '#ffe14d'],
  },
  2018: {
    lineage: 'After Art Nouveau lettering and Butik’s spiral lineup, where every name shares the curve',
    hero: { family: FRAUNCES, weight: 700, italic: true, effect: 'halo' },
    body: { family: FRAUNCES, weight: 500, italic: true },
    layout: 'spiral',
    texture: 'grain',
    inks: ['#f6a6c1', '#c9a7ff', '#ffe3b0'],
  },
  2019: {
    lineage: 'After III Points’ ring lineup and the neon of a carnival midway at night',
    hero: { family: TILT, effect: 'carnival' },
    body: { family: TILT },
    layout: 'ring',
    texture: 'none',
    inks: ['#7ef0d0', '#ff4fd8', '#ffd84d'],
  },
  2020: {
    lineage: 'After livestream overlays and VHS rips: a festival that only happened on a screen',
    hero: { family: VT, upper: true, tracking: '0.04em', effect: 'glitch' },
    body: { family: VT },
    layout: 'stream',
    texture: 'scanlines',
    inks: ['#a78bfa', '#ff3b3b', '#3bffd1'],
  },
  2021: {
    lineage: 'After the Haçienda: hazard stripes, catalogue numbers and 8vo’s modernist grids',
    hero: { family: UNBOUNDED, weight: 900, upper: true, tracking: '-0.02em', effect: 'stencil' },
    body: { family: UNBOUNDED, weight: 500, upper: true },
    layout: 'grid',
    texture: 'none',
    inks: ['#ffd400', '#111111', '#9be564'],
  },
  2022: {
    lineage: 'After Wes Wilson’s Fillmore posters: lettering that melts until it fills the frame',
    hero: { family: BAGEL, effect: 'melt' },
    body: { family: BAGEL },
    layout: 'fillmore',
    texture: 'halftone',
    inks: ['#ff8a00', '#7cffcb', '#ff2e88'],
    backdrop: 'radial-gradient(120% 90% at 50% 40%,#5b1380 0%,#3b0a57 55%,#1f0530 100%)',
  },
  2023: {
    lineage: 'After Lost Lands’ two-tier bill and the blackletter of heavy bass flyers',
    hero: { family: PIRATA, effect: 'slime' },
    body: { family: SHOULDERS, weight: 800, upper: true, tracking: '0.03em' },
    layout: 'blocks',
    texture: 'grain',
    inks: ['#b6ff3b', '#3bff8a', '#ffef3b'],
  },
  2024: {
    lineage: 'After 70s funk type: Cooper Black curves stacked in rainbow outlines',
    hero: { family: CAPRASIMO, effect: 'groovy' },
    body: { family: CAPRASIMO },
    layout: 'groovy',
    texture: 'paper',
    inks: ['#ff5a36', '#ffcf33', '#3fc1a5'],
  },
  2025: {
    lineage: 'After risograph gig posters: two inks, off-register, halftone, a little wobbly',
    hero: { family: GLUTEN, weight: 800, effect: 'riso' },
    body: { family: GLUTEN, weight: 600 },
    layout: 'riso',
    texture: 'halftone',
    inks: ['#ff48b0', '#0078bf', '#ffe800'],
  },
  2026: {
    lineage: 'After Swiss and Berlin techno posters: one grid, A to Z, headliners picked out in colour',
    hero: { family: SHOULDERS, weight: 900, upper: true, tracking: '-0.01em', effect: 'plain' },
    body: { family: SHOULDERS, weight: 700, upper: true, tracking: '0.01em' },
    layout: 'swiss',
    texture: 'none',
    inks: ['#ff3b00', '#111111', '#66e3ff'],
  },
};

export const fontStyle = (f: { family: string; weight?: number; italic?: boolean; upper?: boolean; tracking?: string }) => ({
  fontFamily: f.family,
  fontWeight: f.weight,
  fontStyle: f.italic ? 'italic' : undefined,
  textTransform: f.upper ? ('uppercase' as const) : undefined,
  letterSpacing: f.tracking,
});
