/**
 * Public athlete profile — exported from the private instrument's public
 * fields only (profile.json, Dec 15 2026). Evidence dots are evidence
 * strength, not scores. Identity line is Sid's draft, pending his words.
 */
export const ATHLETE = {
  name: "Sid",
  identityLine: "Reads games like a central midfielder. Moves like a board athlete.",
  quest: "Tahoe season + strength base, measured by how I move.",
  updated: "2026-12-15",
} as const;

export const SKI_RECORD = {
  scope: "Tracked days only (Slopes) — not a lifetime total",
  totals: {days: 5, runs: 61, miles: 74.0, verticalFt: 58261, topMph: 43.7, mountains: 4},
  days: [
    {date: "Dec 11, 2026", resort: "Palisades Tahoe", tag: "big mountain",
     meta: "15 runs · 14.8 mi · 10,109 ft · tallest run 2,251 ft · longest 3.0 mi",
     verticalFt: 10109, topMph: 43.5},
    {date: "Dec 13, 2026", resort: "Alpine Meadows", tag: "3D terrain",
     meta: "11 runs · 11.9 mi · 8,841 ft",
     verticalFt: 8841, topMph: 40.6},
    {date: "Mar 9, 2026", resort: "Heavenly", tag: null,
     meta: "11 runs · 13.4 mi · 10,168 ft · tallest run 1,880 ft",
     verticalFt: 10168, topMph: 43.4},
    {date: "Mar 10, 2026", resort: "Northstar", tag: null,
     meta: "9 runs · 11.2 mi · 9,129 ft",
     verticalFt: 9129, topMph: 34.0},
    {date: "Mar 11, 2026", resort: "Northstar", tag: "engine day",
     meta: "15 runs · 22.7 mi · 20,014 ft · tallest run 2,206 ft",
     verticalFt: 20014, topMph: 43.7},
  ],
} as const;

export const CAPACITIES = [
  {id: "reading", label: "Reading", definition: "Seeing space and anticipating play",
   evidence: 4, proof: "Soccer — central mid, all positions · Volleyball, racket sports"},
  {id: "adaptability", label: "Adaptability", definition: "How fast a new sport or position becomes playable",
   evidence: 4, proof: "12+ sports across board, court, field, trail"},
  {id: "control", label: "Control", definition: "Balance and body position under motion",
   evidence: 4, proof: "Ski — Tahoe Dec 2026, clips + 3D terrain · Ripstick, longboard surf, skate/longboard"},
  {id: "touch", label: "Touch", definition: "Timing and precision with ball or implement",
   evidence: 3, proof: "Golf — high-school team · Tennis — high-school team; pickleball/padel now"},
  {id: "agility", label: "Agility", definition: "Footwork and change of direction",
   evidence: 3, proof: "Soccer, basketball, racket sports, trail"},
  {id: "engine", label: "Engine", definition: "Endurance and repeatability",
   evidence: 2, proof: "Trail run/hike, climbing, ski days"},
] as const;

export const SPORT_FAMILIES = [
  {label: "Board & Glide", sports: ["ski", "longboard surf", "skateboard", "longboard", "ripstick"]},
  {label: "Court & Field", sports: ["soccer", "basketball", "volleyball", "tennis", "pickleball", "padel"]},
  {label: "Vertical & Trail", sports: ["rock climbing", "trail run", "hike"]},
  {label: "Precision", sports: ["golf", "racket sports", "climbing route-reading"]},
] as const;

/** Locker Room sports, anchored here until their highlights publish. */
export const LOCKER_SPORT_ANCHORS = [
  "soccer", "basketball", "ultimate", "skiing", "mountain-biking",
  "trail-running", "skateboarding", "bouldering", "snorkeling",
] as const;
