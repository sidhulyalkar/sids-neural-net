import {ARCADE_CAVE, arcadeCaveFloorHeight, type Point} from "./model";
import {sampleCavernArt} from "./arcadeCavernSurface";

/**
 * The arcade cavern's game bays. Each game's carved niche shows its real title screen
 * (captured from the bundled runtime by scripts/render-arcade-game-screens.mjs), and four
 * boards beside it explain what makes the game interesting, written from each project's
 * GitHub README (sidhulyalkar/stretchicorn, sidhulyalkar/uniRico, sidhulyalkar/unicorn-stampede).
 *
 * Niche order matches the renderer's game targets: left Stretchicorn, back uniRico,
 * right Unicorn Stampede (content.games indices 0, 1, 2).
 */
export type ShowcasePanel = Readonly<{kicker: string; title: string; lines: readonly string[]; stat?: string}>;
export type GameShowcase = Readonly<{
  id: string; title: string; gameIndex: number; accent: string; ink: string;
  screen: string; screenMobile: string; repo: string; panels: readonly ShowcasePanel[];
}>;

export const ARCADE_GAME_SHOWCASE: readonly GameShowcase[] = [
  {
    id: "stretchicorn", title: "Stretchicorn", gameIndex: 0, accent: "#ffcf5a", ink: "#ff7ad9",
    screen: "/world/arcade-cavern/games/stretchicorn-screen.jpg",
    screenMobile: "/world/arcade-cavern/games/stretchicorn-screen-m.jpg",
    repo: "https://github.com/sidhulyalkar/stretchicorn",
    panels: [
      {kicker: "The idea", title: "Stretch · Snap · Shuck", lines: [
        "The heart-body moves with WASD and is the only thing that can be hurt.",
        "The horn aims separately and is safe.",
        "The rainbow between them is a spring, a weapon, a dash line and a resource.",
        "Release the stored tension as a Rainbow Snap.",
      ]},
      {kicker: "The campaign", title: "13 trials, 3 bosses", stat: "Parry gold · dodge cyan", lines: [
        "Five corn enemy archetypes recombine into new spatial problems.",
        "Bosses: Hideaway Husk, Kernel Colonel, two-phase Cap'n Cobtopus.",
        "Four difficulties change decisions, not just stats; Impossible unlocks an Encore.",
      ]},
      {kicker: "js13kGames", title: "13,304 of 13,312 bytes", stat: "8 bytes free", lines: [
        "No sprite sheets, raster art, audio files, web fonts or network calls.",
        "One Canvas shape grammar draws everything: ellipses become bodies, kernels and eyes; arcs become shields and skies.",
      ]},
      {kicker: "Engineering", title: "The corn has a synthesizer", lines: [
        "Music is a tiny Web Audio 16-step sequencer that reads combo, boss and phase.",
        "Style scoring is anti-farm: renewable boss actions score zero.",
        "Deterministic packaging, smoke-tested in Chromium, Firefox and WebKit.",
      ]},
    ],
  },
  {
    id: "unirico", title: "uniRico", gameIndex: 1, accent: "#9fe3ff", ink: "#ff8fc8",
    screen: "/world/arcade-cavern/games/unirico-screen.jpg",
    screenMobile: "/world/arcade-cavern/games/unirico-screen-m.jpg",
    repo: "https://github.com/sidhulyalkar/uniRico",
    panels: [
      {kicker: "How it plays", title: "Read · aim · ricochet · restore", lines: [
        "Aim a unicorn horn and bend one rainbow through a grumpy sky.",
        "A cloud's badge is the exact number of ricochets required before impact.",
        "Restore the clouds in order to clear the level.",
      ]},
      {kicker: "The physics", title: "One simulation for everything", lines: [
        "The same fixed-step projectile model runs play, the aiming preview, Help playback, tutorials and automated campaign proofs.",
        "Click can never re-aim a shot; an adversarial test guards it.",
      ]},
      {kicker: "The campaign", title: "50 levels", stat: "11,512 of 13,312 bytes", lines: [
        "Prisms, portals, wind, gravity, spin, magnetism and moving clouds all modify the same shot.",
        "Levels 41–50 are exact 180° rotations of 31–40: symmetry as a content primitive.",
      ]},
      {kicker: "Compression", title: "Make every byte do more", lines: [
        "Tuple-encoded levels; stored solutions double as tests, tutorials and Help.",
        "Terser → Roadroller → Zopfli: the smaller final ZIP wins.",
        "CI rebuilds the package and requires byte-for-byte equality.",
      ]},
    ],
  },
  {
    id: "unicorn-stampede", title: "Unicorn Stampede", gameIndex: 2, accent: "#ffd76a", ink: "#7be0b0",
    screen: "/world/arcade-cavern/games/unicorn-stampede-screen.jpg",
    screenMobile: "/world/arcade-cavern/games/unicorn-stampede-screen-m.jpg",
    repo: "https://github.com/sidhulyalkar/unicorn-stampede",
    panels: [
      {kicker: "How it plays", title: "Manage the herd", lines: [
        "Steer one of six unicorns while the rest follow the Rainbow Highways you paint.",
        "Crack the Rainbow Whip, Dash, and press F to hand off to whoever needs you most.",
      ]},
      {kicker: "Win and lose", title: "Destroy the town", stat: "3 captures = game over", lines: [
        "Break the Bakery, Market, Greenhouse and Clock Tower.",
        "Team up to smash Town Hall, then take over all four districts.",
        "No timer: rescue captured unicorns before it is too late.",
      ]},
      {kicker: "The town fights back", title: "Sweep · Snatch · Rebuild", lines: [
        "Cleaners erase paint, snatch distracted unicorns or rebuild what you broke.",
        "Four worlds: Prismborough, Washwater Bay, Cloudtop Heights, Faultline Frontier.",
      ]},
      {kicker: "Engineering", title: "From 13 KB to showcase", stat: "13,307 of 13,312 bytes", lines: [
        "Town art comes from a procedural drawing grammar, not sprite sheets.",
        "Newer systems plug into one ordered hook seam; Herd Flow measures distributed play.",
        "Qualified in Chromium and Firefox.",
      ]},
    ],
  },
];

/** Description board size (portrait) and how they hang. */
export const SHOWCASE_PANEL = {width: 1.02, height: 1.36, gap: .14, centreAboveFloor: 1.62, standoff: .07, viewDistance: 2.2} as const;

export type ShowcasePanelSlot = Readonly<{
  id: string; gameIndex: number; panel: number;
  centre: {x: number; y: number; z: number}; normal: Point; yaw: number; view: Point;
}>;

function wallAt(side: "left" | "right", z: number, height: number) {
  const floor = arcadeCaveFloorHeight({x: 16, z});
  let lo = 0, hi = .5;
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    const s = sampleCavernArt(side, z, .5, mid, SHOWCASE_PANEL.standoff);
    if (!s) return null;
    if (s.position.y - floor < height) lo = mid; else hi = mid;
  }
  return sampleCavernArt(side, z, .5, (lo + hi) / 2, SHOWCASE_PANEL.standoff);
}

/**
 * Side games: four boards along their wall, running from beside the niche toward the entrance.
 * Back game: two boards either side of its niche, where the rear photographs used to hang.
 */
export function showcasePanelSlots(): ShowcasePanelSlot[] {
  const P = SHOWCASE_PANEL, slots: ShowcasePanelSlot[] = [];
  const pitch = P.width + P.gap;
  for (const game of ARCADE_GAME_SHOWCASE) {
    if (game.gameIndex === 1) {
      const floor = arcadeCaveFloorHeight(ARCADE_CAVE.wall);
      [11.7, 12.88, 19.12, 20.3].forEach((x, k) => {
        const centre = {x, y: floor + P.centreAboveFloor, z: -63.32 - P.standoff};
        slots.push({id: `game-panel:${game.gameIndex}:${k}`, gameIndex: game.gameIndex, panel: k,
          centre, normal: {x: 0, z: -1}, yaw: Math.PI, view: {x, z: centre.z - P.viewDistance}});
      });
      continue;
    }
    const side = game.gameIndex === 0 ? "left" : "right";
    // The cave widens toward the back, so walk the wall by arc length and face each board square to it.
    let z = -69.75;
    for (let k = 0; k < game.panels.length; k++) {
      const half = P.width / 2;
      const probe = (zz: number) => wallAt(side, zz, P.centreAboveFloor)!.position;
      // Find the z whose arc distance from the previous edge is half a board.
      let zc = z - half;
      for (let it = 0; it < 4; it++) {
        const a = probe(z), c = probe(zc);
        const d = Math.hypot(c.x - a.x, c.z - a.z);
        zc = z - (z - zc) * half / Math.max(1e-6, d);
      }
      const c = probe(zc), a = probe(zc + .25), b = probe(zc - .25);
      const tx = b.x - a.x, tz = b.z - a.z, tl = Math.hypot(tx, tz) || 1;
      let n = {x: -tz / tl, z: tx / tl};
      if ((side === "left") !== (n.x > 0)) n = {x: -n.x, z: -n.z};
      slots.push({id: `game-panel:${game.gameIndex}:${k}`, gameIndex: game.gameIndex, panel: k,
        centre: {x: c.x, y: c.y, z: c.z}, normal: n, yaw: Math.atan2(n.x, n.z),
        view: {x: c.x + n.x * P.viewDistance, z: c.z + n.z * P.viewDistance}});
      // Advance to the far edge plus the gap.
      let ze = zc - half;
      for (let it = 0; it < 4; it++) {
        const d = Math.hypot(probe(ze).x - c.x, probe(ze).z - c.z);
        ze = zc - (zc - ze) * (half + P.gap) / Math.max(1e-6, d);
      }
      z = ze;
    }
  }
  return slots;
}

export const showcaseForPanel = (id: string) => {
  const m = /^game-panel:(\d+):(\d+)$/.exec(id);
  if (!m) return null;
  const game = ARCADE_GAME_SHOWCASE.find((g) => g.gameIndex === Number(m[1]));
  return game ? {game, panel: game.panels[Number(m[2])] ?? null} : null;
};
