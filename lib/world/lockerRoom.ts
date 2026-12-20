import type {Activity} from "./activities";
import type {RegionId} from "./model";

/**
 * The Locker Room: Sid's teams and the sports he plays.
 * Teams and sports come from what the site already says about him (the contact
 * page's sports, FRONTIER's followed teams, the iLand's own activities). Nothing
 * here is invented: achievements stay empty until Sid supplies them.
 */
export type LockerTeam = Readonly<{
  id: string; name: string; short: string; league: string;
  crest: string; colors: readonly [string, string]; href: string;
}>;

/** Crest PNGs: frertommy/team-logos (ESPN public team crest sources), fan tribute; marks belong to the clubs. */
export const CREST_ATTRIBUTION =
  "Chelsea FC / New England Patriots / Golden State Warriors crests from frertommy/team-logos (ESPN public sources), shown as a fan tribute; trademarks belong to the teams.";

export const LOCKER_ROOM_TEAMS: readonly LockerTeam[] = [
  {id: "chelsea", name: "Chelsea FC", short: "CHELSEA", league: "Premier League",
    crest: "/world/locker-room/crests/chelsea-crest.png", colors: ["#034694", "#f1f3f6"],
    href: "https://www.chelseafc.com"},
  {id: "patriots", name: "New England Patriots", short: "PATRIOTS", league: "NFL",
    crest: "/world/locker-room/crests/patriots-crest.png", colors: ["#002244", "#c60c30"],
    href: "https://www.patriots.com"},
  {id: "warriors", name: "Golden State Warriors", short: "WARRIORS", league: "NBA",
    crest: "/world/locker-room/crests/warriors-crest.png", colors: ["#1d428a", "#ffc72c"],
    href: "https://www.nba.com/warriors"},
];

export type LockerSport = Readonly<{
  id: string; name: string; color: string;
  /** Jump straight into this sport somewhere on the island. */
  play?: Readonly<{activity: Activity; region: RegionId}>;
  /** Pages on this site about it. */
  links?: readonly Readonly<{label: string; href: string}>[];
  /**
   * Highlight surface for this sport. "live" only where published footage or
   * a real gallery exists today; otherwise "coming" and the href lands on
   * the athlete profile rather than a dead page.
   */
  highlights: Readonly<{status: "live" | "coming"; label: string; href: string}>;
}>;

const coming = (id: string) =>
  ({status: "coming", label: "Highlights coming", href: `/athlete#sport-${id}`}) as const;
export const LOCKER_SPORTS: readonly LockerSport[] = [
  {id: "soccer", name: "Soccer", color: "#2e7a4e", highlights: coming("soccer")},
  {id: "basketball", name: "Basketball", color: "#c8682c", highlights: coming("basketball")},
  {id: "ultimate", name: "Ultimate frisbee", color: "#3a6db3", highlights: coming("ultimate")},
  {id: "skiing", name: "Skiing", color: "#5f9fd3",
    play: {activity: "ski", region: "mountain"},
    links: [{label: "Ski highlights", href: "/photography/ski"}],
    highlights: {status: "live", label: "Ski highlights", href: "/photography/ski"}},
  {id: "mountain-biking", name: "Mountain biking", color: "#9a6a3c",
    play: {activity: "bike", region: "desert"}, highlights: coming("mountain-biking")},
  {id: "trail-running", name: "Trail running", color: "#6f8a3a",
    play: {activity: "run", region: "grove"}, highlights: coming("trail-running")},
  {id: "skateboarding", name: "Skateboarding", color: "#7d4fa6",
    play: {activity: "skate", region: "grove"}, highlights: coming("skateboarding")},
  {id: "bouldering", name: "Bouldering", color: "#a8553f",
    play: {activity: "boulder", region: "mountain"}, highlights: coming("bouldering")},
  {id: "snorkeling", name: "Snorkeling", color: "#1f8a92",
    play: {activity: "run", region: "lagoon"},
    links: [{label: "Marine encounters", href: "/photography/marine"}],
    highlights: {status: "live", label: "Marine encounters", href: "/photography/marine"}},
];

export type Achievement = Readonly<{title: string; year?: number; detail?: string; sport?: string}>;
/** Sid's own results, in his words. The trophy shelf is built only when this has entries. */
export const SPORTS_ACHIEVEMENTS: readonly Achievement[] = [];

export const lockerTeam = (id: string) => LOCKER_ROOM_TEAMS.find((t) => t.id === id);
export const lockerSport = (id: string) => LOCKER_SPORTS.find((s) => s.id === id);
/** Every locker opens: play it, watch highlights, or land on the athlete profile. */
export const lockerSportInteractive = (_s: LockerSport) => true;
