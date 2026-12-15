/**
 * Athletic profile data model — seasons → trips → activities.
 *
 * Stats are source-labelled. Slopes share-card values (runs, distance,
 * vertical, top speed, tallest/longest run) are transcribed from Sid's
 * Slopes images; Apple Health window/HR supplements Dec 2026 days.
 * GPX: Alpine Meadows Dec 13 2026 exported and live in the 3D viewer;
 * other days render their Slopes image until their GPX is exported
 * (Slopes Logbook → recording → ••• → Export As → GPX File).
 */
export type SkiActivity = {
  id: string;
  date: string;
  resort: string;
  source: 'Slopes';
  window?: string;
  activeHours?: number;
  heartRateAvg?: number;
  heartRateMax?: number;
  runs: number;
  distanceMi: number;
  verticalDescendedFt: number;
  topSpeedMph: number;
  tallestRunFt: number;
  longestRunMi: number;
  shareImageSrc: string;
  gpxSrc?: string;
  terrainSrc?: string;
  osmSrc?: string;
};

export type SkiTrip = {
  slug: string;
  title: string;
  href?: string;
  dates: string;
  base: string;
  activities: SkiActivity[];
};

export type SkiSeason = { id: string; label: string; trips: SkiTrip[] };

export const skiSeasons: SkiSeason[] = [
  {
    id: '2026-27',
    label: '2026–27 season',
    trips: [
      {
        slug: 'tahoe-dec-2026',
        title: 'Tahoe, December 2026',
        href: '/trips/tahoe-dec-2026',
        dates: 'Dec 10–13, 2026',
        base: 'Kings Beach, Lake Tahoe',
        activities: [
          {
            id: 'tahoe-2026-12-11', date: '2026-12-11',
            resort: 'Palisades Tahoe — Olympic Valley', source: 'Slopes',
            window: '11:02–16:23', activeHours: 1.94, heartRateAvg: 111, heartRateMax: 169,
            runs: 15, distanceMi: 14.8, verticalDescendedFt: 10109, topSpeedMph: 43.5,
            tallestRunFt: 2251, longestRunMi: 3.0,
            shareImageSrc: '/trips/tahoe-dec-2026/slopes/2026-12-11-palisades-olympic-valley.jpg',
            terrainSrc: '/ski/terrain/palisades-olympic-valley.json',
          },
          {
            id: 'tahoe-2026-12-13', date: '2026-12-13',
            resort: 'Alpine Meadows (Palisades Tahoe)', source: 'Slopes',
            window: '12:56–16:08', activeHours: 1.32, heartRateAvg: 108, heartRateMax: 169,
            runs: 11, distanceMi: 11.9, verticalDescendedFt: 8841, topSpeedMph: 40.6,
            tallestRunFt: 959, longestRunMi: 1.4,
            shareImageSrc: '/trips/tahoe-dec-2026/slopes/2026-12-13-alpine-meadows.jpg',
            gpxSrc: '/trips/tahoe-dec-2026/slopes/2026-12-13-alpine-meadows.gpx',
            terrainSrc: '/ski/terrain/alpine-meadows.json',
          },
        ],
      },
    ],
  },
  {
    id: '2025-26',
    label: '2025–26 season',
    trips: [
      {
        slug: 'tahoe-mar-2026',
        title: 'Tahoe, March 2026',
        dates: 'Mar 9–11, 2026',
        base: 'Lake Tahoe',
        activities: [
          {
            id: 'tahoe-2026-03-09', date: '2026-03-09', resort: 'Heavenly', source: 'Slopes',
            runs: 11, distanceMi: 13.4, verticalDescendedFt: 10168, topSpeedMph: 43.4,
            tallestRunFt: 1880, longestRunMi: 2.3,
            shareImageSrc: '/ski/2025-26/2026-03-09-heavenly.jpg',
          },
          {
            id: 'tahoe-2026-03-10', date: '2026-03-10', resort: 'Northstar California', source: 'Slopes',
            runs: 9, distanceMi: 11.2, verticalDescendedFt: 9129, topSpeedMph: 34.0,
            tallestRunFt: 1770, longestRunMi: 2.2,
            shareImageSrc: '/ski/2025-26/2026-03-10-northstar-california.jpg',
          },
          {
            id: 'tahoe-2026-03-11', date: '2026-03-11', resort: 'Northstar California', source: 'Slopes',
            runs: 15, distanceMi: 22.7, verticalDescendedFt: 20014, topSpeedMph: 43.7,
            tallestRunFt: 2206, longestRunMi: 2.9,
            shareImageSrc: '/ski/2025-26/2026-03-11-northstar-california.jpg',
          },
        ],
      },
    ],
  },
];

export const allSkiActivities: SkiActivity[] = skiSeasons.flatMap((s) =>
  s.trips.flatMap((t) => t.activities),
);

export function totalsFor(activities: SkiActivity[]) {
  return {
    skiDays: activities.length,
    runs: activities.reduce((sum, a) => sum + a.runs, 0),
    distanceMi: activities.reduce((sum, a) => sum + a.distanceMi, 0),
    verticalDescendedFt: activities.reduce((sum, a) => sum + a.verticalDescendedFt, 0),
    topSpeedMph: Math.max(0, ...activities.map((a) => a.topSpeedMph)),
    activeHours: activities.reduce((sum, a) => sum + (a.activeHours ?? 0), 0),
  };
}

export function seasonTotals(season: SkiSeason) {
  return { ...totalsFor(season.trips.flatMap((t) => t.activities)), trips: season.trips.length };
}

/** Totals across tracked days shown on the site — not a lifetime claim. */
export const trackedTotals = totalsFor(allSkiActivities);

function recordBy(key: 'topSpeedMph' | 'verticalDescendedFt' | 'distanceMi' | 'tallestRunFt') {
  return allSkiActivities.reduce((best, a) => (a[key] > best[key] ? a : best), allSkiActivities[0]);
}

export const personalRecords = {
  topSpeed: recordBy('topSpeedMph'),
  biggestVerticalDay: recordBy('verticalDescendedFt'),
  longestDay: recordBy('distanceMi'),
  tallestRun: recordBy('tallestRunFt'),
};
