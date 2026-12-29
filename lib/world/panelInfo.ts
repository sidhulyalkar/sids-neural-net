import type {LineupPoster} from "./lineupPosters";
import {CREST_ATTRIBUTION, type LockerSport, type LockerTeam} from "./lockerRoom";
import {ATHLETE, CAPACITIES, SKI_RECORD, SPORT_FAMILIES} from "../../src/data/athleteProfile";

/**
 * One informative-panel model for every clickable thing in the world:
 * eyebrow, title, context line, key facts, and actions. Builders only
 * restate data that already exists on the site — nothing invented.
 * Internal hrefs are checked against KNOWN_ROUTES in tests so a panel
 * can never ship a dead link.
 */
export type PanelFact = Readonly<{label: string; value: string}>;
export type PanelAction = Readonly<{label: string; href: string; external?: boolean}>;
export type PanelInfo = Readonly<{
  eyebrow: string; title: string; context: string;
  facts: readonly PanelFact[]; actions: readonly PanelAction[];
  credit?: string;
}>;

/** Routes that exist in the tree (sitemap static pages + known sections). */
export const KNOWN_ROUTES: readonly string[] = [
  "/", "/about", "/projects", "/ideas", "/photography", "/photography/ski",
  "/photography/marine", "/photography/wild", "/arcade", "/frontier",
  "/publications", "/resume", "/contact", "/lineups", "/concerts", "/life",
  "/athlete", "/travel", "/field-notes", "/world",
];
export const isKnownHref = (href: string) =>
  href.startsWith("https://") ||
  KNOWN_ROUTES.some((r) => href === r || href.startsWith(r + "#") || href.startsWith(r + "/"));

export function posterPanel(p: LineupPoster, index: number, total: number): PanelInfo {
  return {
    eyebrow: `AUDITORY CORTEX · ${p.year}`,
    title: p.name,
    context: `Sid's ${p.year} in music — one festival lineup per year, built from that year's listening and the shows he went to.`,
    facts: [
      {label: "Year", value: String(p.year)},
      {label: "Vibe", value: p.vibe},
      {label: "Headliners", value: p.headliners.join(" · ")},
      {label: "In the series", value: `${index + 1} of ${total} flyers · 2014–2026`},
      {label: "Mix", value: p.mix ? "Spotify mix for this year" : "No mix yet"},
    ],
    actions: [
      {label: "Open the flyer", href: `/lineups#y${p.year}`},
      ...(p.mix ? [{label: "Play the mix ↗", href: `https://open.spotify.com/playlist/${p.mix}`, external: true}] : []),
      {label: "All lineups", href: "/lineups"},
      {label: "Concerts", href: "/concerts"},
    ],
  };
}

export function turntablePanel(latest: LineupPoster, total: number): PanelInfo {
  return {
    eyebrow: "LISTENING ROOM · TURNTABLE",
    title: "Now spinning",
    context: `The deck plays the newest Auditory Cortex year — ${latest.name} (${latest.year}). Thirteen flyers on the walls, one per year since 2014.`,
    facts: [
      {label: "On the platter", value: `${latest.name} · ${latest.year}`},
      {label: "Vibe", value: latest.vibe},
      {label: "Headliners", value: latest.headliners.join(" · ")},
      {label: "Flyers in the room", value: `${total} · 2014–2026`},
    ],
    actions: [
      ...(latest.mix ? [{label: "Play the mix ↗", href: `https://open.spotify.com/playlist/${latest.mix}`, external: true}] : []),
      {label: `Open the ${latest.year} flyer`, href: `/lineups#y${latest.year}`},
      {label: "All lineups", href: "/lineups"},
    ],
  };
}

export function sportPanel(s: LockerSport): PanelInfo {
  const live = s.highlights.status === "live";
  return {
    eyebrow: "LOCKER ROOM",
    title: s.name,
    context: s.context,
    facts: [
      {label: "Family", value: s.family},
      {label: "Highlights", value: live ? "Published — watch them" : "Coming — profile is the record so far"},
      ...(s.play ? [{label: "On the island", value: `Playable · ${s.play.activity} at the ${s.play.region}`}] : []),
      {label: "Athlete profile", value: `Anchored at #sport-${s.id}`},
    ],
    actions: [
      {label: s.highlights.label, href: s.highlights.href},
      {label: "Athlete profile", href: `/athlete#sport-${s.id}`},
      ...(s.links ?? []).filter((l) => l.href !== s.highlights.href)
        .map((l) => ({label: l.label, href: l.href})),
    ],
  };
}

export function teamPanel(t: LockerTeam): PanelInfo {
  return {
    eyebrow: `LOCKER ROOM · ${t.league.toUpperCase()}`,
    title: t.name,
    context: "One of the three teams on the Locker Room wall.",
    facts: [
      {label: "League", value: t.league},
      {label: "Official site", value: t.href.replace("https://www.", "").replace("https://", "")},
      {label: "On the wall with", value: "Chelsea FC · Patriots · Warriors"},
    ],
    actions: [
      {label: `${t.name} official site ↗`, href: t.href, external: true},
      {label: "Athlete profile", href: "/athlete"},
    ],
    credit: CREST_ATTRIBUTION,
  };
}

export function athletePanel(): PanelInfo {
  const t = SKI_RECORD.totals;
  return {
    eyebrow: "LOCKER ROOM · ATHLETE PROFILE",
    title: "Sid — by the numbers",
    context: `${ATHLETE.identityLine} ${ATHLETE.quest}`,
    facts: [
      {label: "Ski days tracked", value: `${t.days} days · ${t.runs} runs · ${t.mountains} mountains`},
      {label: "Distance / vertical", value: `${t.miles.toFixed(1)} mi · ${t.verticalFt.toLocaleString("en-US")} ft`},
      {label: "Top speed", value: `${t.topMph} mph`},
      {label: "Capacities", value: CAPACITIES.map((c) => c.label).join(" · ")},
      {label: "Sport families", value: SPORT_FAMILIES.map((f) => f.label).join(" · ")},
      {label: "Scope", value: SKI_RECORD.scope},
    ],
    actions: [
      {label: "Open the athlete profile", href: "/athlete"},
      {label: "Ski highlights", href: "/photography/ski"},
      {label: "Marine encounters", href: "/photography/marine"},
    ],
  };
}

export type GameLike = Readonly<{
  title: string; subtitle: string; href: string;
  description?: string; status?: string; tags?: readonly string[];
  controls?: readonly Readonly<{input: string; action: string}>[];
  repoUrl?: string;
}>;
export function gamePanel(g: GameLike, index: number, total: number): PanelInfo {
  return {
    eyebrow: "ARCADE CAVERN · CARVED GAME",
    title: g.title,
    context: g.description ?? g.subtitle,
    facts: [
      {label: "Tagline", value: g.subtitle},
      ...(g.status ? [{label: "Status", value: g.status}] : []),
      ...(g.tags?.length ? [{label: "Tags", value: g.tags.join(" · ")}] : []),
      ...(g.controls?.length
        ? [{label: "Controls", value: g.controls.slice(0, 4).map((c) => `${c.input} — ${c.action}`).join("; ")}]
        : []),
      {label: "In the cavern", value: `Game ${index + 1} of ${total}`},
    ],
    actions: [
      {label: `Play ${g.title}`, href: g.href},
      {label: "All games", href: "/arcade"},
      ...(g.repoUrl ? [{label: "Source ↗", href: g.repoUrl, external: true}] : []),
    ],
  };
}
