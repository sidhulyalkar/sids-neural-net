/**
 * Tahoe Dec 2026 — label + ranking for all 39 clips.
 * Tiers: S = best-of showcase (rank = narrative order), A = verified good reserve
 * (currently none), B = longer unverified, excluded for now / analyze later
 * (rank = analysis priority, NOT quality), C = frame-verified helmet-blocked/bad,
 * D = short/accidental. Labels/tags only where frame-verified; B clips carry no
 * content label. Resort by day confirmed by Sid + Slopes cards: Dec 11 = Palisades
 * Tahoe — Olympic Valley, Dec 13 = Alpine Meadows (Palisades Tahoe); no per-clip trail claims.
 */
export type ClipTier = 'S' | 'A' | 'B' | 'C' | 'D';

export const clipResortByDay: Record<'Dec 11' | 'Dec 13', string> = {
  'Dec 11': 'Palisades Tahoe — Olympic Valley',
  'Dec 13': 'Alpine Meadows (Palisades Tahoe)',
};

export type RankedClip = {
  clip: string;
  file: string;
  day: 'Dec 11' | 'Dec 13';
  time: string;
  /** Probed duration where frame-checked, otherwise camera-timestamp approx. */
  duration: string;
  approxDuration: string;
  tier: ClipTier;
  rank: number;
  label: string;
  tags: string[];
  verified: boolean;
  reason: string;
  nextAction: string;
};

export const clipTierMeta: Record<ClipTier, { name: string; blurb: string }> = {
  S: { name: 'S · Best of', blurb: 'Frame-verified showcase clips, in narrative order.' },
  A: { name: 'A · Reserve', blurb: 'Verified good, held in reserve. None yet.' },
  B: { name: 'B · Pending analysis', blurb: 'Longer clips, unverified — excluded for now, analyze later.' },
  C: { name: 'C · Helmet-blocked', blurb: 'Frame-verified bad angle; family archive only.' },
  D: { name: 'D · Short / accidental', blurb: 'Too short or accidental for the showcase.' },
};

export const tahoeClipRanking: RankedClip[] = [
  {
    "clip": "0278",
    "file": "DJI_20261211125232_0278_D.MP4",
    "day": "Dec 11",
    "time": "12:52",
    "duration": "31.8s",
    "approxDuration": "0:34",
    "tier": "S",
    "rank": 1,
    "label": "Sun through the pines",
    "tags": [
      "trees",
      "sun",
      "pov"
    ],
    "verified": true,
    "reason": "Opener: bright midday pines opening to a wide shadow-striped slope; cleanest first impression.",
    "nextAction": "In best-of showcase + public curated set."
  },
  {
    "clip": "0290",
    "file": "DJI_20261211163628_0290_D.MP4",
    "day": "Dec 11",
    "time": "16:36",
    "duration": "42.9s",
    "approxDuration": "0:44",
    "tier": "S",
    "rank": 2,
    "label": "Quiet trees, late light",
    "tags": [
      "trees",
      "pov"
    ],
    "verified": true,
    "reason": "Contrast piece: shaded late-afternoon tree run, calm after the opener.",
    "nextAction": "In best-of showcase + public curated set."
  },
  {
    "clip": "0305",
    "file": "DJI_20261213162139_0305_D.MP4",
    "day": "Dec 13",
    "time": "16:21",
    "duration": "61.0s",
    "approxDuration": "1:04",
    "tier": "S",
    "rank": 3,
    "label": "Off the ridge",
    "tags": [
      "steep",
      "trees",
      "scenic"
    ],
    "verified": true,
    "reason": "Longest/boldest verified clip: steep tree-lined slope, sunlit ridge, groomed roller exit.",
    "nextAction": "In best-of showcase + public curated set."
  },
  {
    "clip": "0309",
    "file": "DJI_20261213165320_0309_D.MP4",
    "day": "Dec 13",
    "time": "16:53",
    "duration": "37.9s",
    "approxDuration": "0:40",
    "tier": "S",
    "rank": 4,
    "label": "Between rock and pine",
    "tags": [
      "trees",
      "rock",
      "pov"
    ],
    "verified": true,
    "reason": "Most technical verified line: tracked snow threading pines and exposed rock.",
    "nextAction": "In best-of showcase + public curated set."
  },
  {
    "clip": "0307",
    "file": "DJI_20261213164029_0307_D.MP4",
    "day": "Dec 13",
    "time": "16:40",
    "duration": "29.7s",
    "approxDuration": "0:32",
    "tier": "S",
    "rank": 5,
    "label": "The run home",
    "tags": [
      "groomer",
      "base"
    ],
    "verified": true,
    "reason": "Narrative turn: groomer easing to base buildings/lifts, day winding down.",
    "nextAction": "In best-of showcase + public curated set."
  },
  {
    "clip": "0311",
    "file": "DJI_20261213170535_0311_D.MP4",
    "day": "Dec 13",
    "time": "17:05",
    "duration": "28.0s",
    "approxDuration": "0:30",
    "tier": "S",
    "rank": 6,
    "label": "Last groomer",
    "tags": [
      "groomer",
      "scenic"
    ],
    "verified": true,
    "reason": "Wide corduroy and forested hillside; breathing room before the closer.",
    "nextAction": "In best-of showcase + public curated set."
  },
  {
    "clip": "0312",
    "file": "DJI_20261213171247_0312_D.MP4",
    "day": "Dec 13",
    "time": "17:12",
    "duration": "45.0s",
    "approxDuration": "0:47",
    "tier": "S",
    "rank": 7,
    "label": "Golden hour traverse",
    "tags": [
      "scenic",
      "golden hour",
      "trees",
      "snowboarder alongside"
    ],
    "verified": true,
    "reason": "Closer: companion alongside, trees and sunlit peaks in last light; no fall.",
    "nextAction": "In best-of showcase + public curated set."
  },
  {
    "clip": "0308",
    "file": "DJI_20261213165054_0308_D.MP4",
    "day": "Dec 13",
    "time": "16:50",
    "duration": "1:56",
    "approxDuration": "1:56",
    "tier": "B",
    "rank": 1,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0300",
    "file": "DJI_20261213143157_0300_D.MP4",
    "day": "Dec 13",
    "time": "14:31",
    "duration": "1:41",
    "approxDuration": "1:41",
    "tier": "B",
    "rank": 2,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0310",
    "file": "DJI_20261213170256_0310_D.MP4",
    "day": "Dec 13",
    "time": "17:02",
    "duration": "1:35",
    "approxDuration": "1:35",
    "tier": "B",
    "rank": 3,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0313",
    "file": "DJI_20261213171436_0313_D.MP4",
    "day": "Dec 13",
    "time": "17:14",
    "duration": "1:22",
    "approxDuration": "1:22",
    "tier": "B",
    "rank": 4,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0304",
    "file": "DJI_20261213160028_0304_D.MP4",
    "day": "Dec 13",
    "time": "16:00",
    "duration": "1:28",
    "approxDuration": "1:28",
    "tier": "B",
    "rank": 5,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0301",
    "file": "DJI_20261213144623_0301_D.MP4",
    "day": "Dec 13",
    "time": "14:46",
    "duration": "0:58",
    "approxDuration": "0:58",
    "tier": "B",
    "rank": 6,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0287",
    "file": "DJI_20261211154813_0287_D.MP4",
    "day": "Dec 11",
    "time": "15:48",
    "duration": "2:03",
    "approxDuration": "2:03",
    "tier": "B",
    "rank": 7,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0288",
    "file": "DJI_20261211155022_0288_D.MP4",
    "day": "Dec 11",
    "time": "15:50",
    "duration": "1:35",
    "approxDuration": "1:35",
    "tier": "B",
    "rank": 8,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0293",
    "file": "DJI_20261211171631_0293_D.MP4",
    "day": "Dec 11",
    "time": "17:16",
    "duration": "1:47",
    "approxDuration": "1:47",
    "tier": "B",
    "rank": 9,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0283",
    "file": "DJI_20261211140912_0283_D.MP4",
    "day": "Dec 11",
    "time": "14:09",
    "duration": "1:17",
    "approxDuration": "1:17",
    "tier": "B",
    "rank": 10,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0281",
    "file": "DJI_20261211135907_0281_D.MP4",
    "day": "Dec 11",
    "time": "13:59",
    "duration": "1:11",
    "approxDuration": "1:11",
    "tier": "B",
    "rank": 11,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0280",
    "file": "DJI_20261211135110_0280_D.MP4",
    "day": "Dec 11",
    "time": "13:51",
    "duration": "1:04",
    "approxDuration": "1:04",
    "tier": "B",
    "rank": 12,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0303",
    "file": "DJI_20261213154708_0303_D.MP4",
    "day": "Dec 13",
    "time": "15:47",
    "duration": "5:46",
    "approxDuration": "5:46",
    "tier": "B",
    "rank": 13,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Long recording \u2014 moment-mine, extract arcs later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0302",
    "file": "DJI_20261213145638_0302_D.MP4",
    "day": "Dec 13",
    "time": "14:56",
    "duration": "5:43",
    "approxDuration": "5:43",
    "tier": "B",
    "rank": 14,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Long recording \u2014 moment-mine, extract arcs later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0295",
    "file": "DJI_20261211171931_0295_D.MP4",
    "day": "Dec 11",
    "time": "17:19",
    "duration": "10:13",
    "approxDuration": "10:13",
    "tier": "B",
    "rank": 15,
    "label": "Unverified \u2014 pending analysis",
    "tags": [],
    "verified": false,
    "reason": "Longer clip, not frame-verified (LRF over transfer limit / check not completed). Excluded for now per Sid; analyze later. Long recording \u2014 moment-mine, extract arcs later. Rank is analysis priority, not quality.",
    "nextAction": "Frame-check contact sheet (15/50/85%), then promote to S/A or demote to C/D with evidence."
  },
  {
    "clip": "0294",
    "file": "DJI_20261211171819_0294_D.MP4",
    "day": "Dec 11",
    "time": "17:18",
    "duration": "54.9s",
    "approxDuration": "0:57",
    "tier": "C",
    "rank": 1,
    "label": "Helmet-blocked",
    "tags": [
      "helmet-blocked"
    ],
    "verified": true,
    "reason": "Frame-verified: helmet-blocked; distant snowboarder mid-clip.",
    "nextAction": "Family archive only; camera-angle lesson. Revisit only if a clean sub-segment is found."
  },
  {
    "clip": "0284",
    "file": "DJI_20261211141127_0284_D.MP4",
    "day": "Dec 11",
    "time": "14:11",
    "duration": "34.6s",
    "approxDuration": "0:37",
    "tier": "C",
    "rank": 2,
    "label": "Helmet-blocked",
    "tags": [
      "helmet-blocked"
    ],
    "verified": true,
    "reason": "Frame-verified: helmet fills frame; ski tips, another skier's legs.",
    "nextAction": "Family archive only; camera-angle lesson. Revisit only if a clean sub-segment is found."
  },
  {
    "clip": "0291",
    "file": "DJI_20261211165954_0291_D.MP4",
    "day": "Dec 11",
    "time": "16:59",
    "duration": "31.1s",
    "approxDuration": "0:33",
    "tier": "C",
    "rank": 3,
    "label": "Helmet-blocked",
    "tags": [
      "helmet-blocked"
    ],
    "verified": true,
    "reason": "Frame-verified: helmet + blue snow; distant skiers at top edge.",
    "nextAction": "Family archive only; camera-angle lesson. Revisit only if a clean sub-segment is found."
  },
  {
    "clip": "0285",
    "file": "DJI_20261211141754_0285_D.MP4",
    "day": "Dec 11",
    "time": "14:17",
    "duration": "39.0s",
    "approxDuration": "0:42",
    "tier": "C",
    "rank": 4,
    "label": "Helmet-blocked",
    "tags": [
      "helmet-blocked"
    ],
    "verified": true,
    "reason": "Frame-verified: helmet + tracked snow only.",
    "nextAction": "Family archive only; camera-angle lesson. Revisit only if a clean sub-segment is found."
  },
  {
    "clip": "0292",
    "file": "DJI_20261211171520_0292_D.MP4",
    "day": "Dec 11",
    "time": "17:15",
    "duration": "13.2s",
    "approxDuration": "0:16",
    "tier": "C",
    "rank": 5,
    "label": "Helmet-blocked",
    "tags": [
      "helmet-blocked"
    ],
    "verified": true,
    "reason": "Frame-verified: helmet; own + friend's skis close-up, also short.",
    "nextAction": "Family archive only; camera-angle lesson. Revisit only if a clean sub-segment is found."
  },
  {
    "clip": "0277",
    "file": "DJI_20261211125217_0277_D.MP4",
    "day": "Dec 11",
    "time": "12:52",
    "duration": "8.3s",
    "approxDuration": "0:11",
    "tier": "D",
    "rank": 1,
    "label": "Short clip",
    "tags": [
      "short",
      "tilted",
      "duplicate"
    ],
    "verified": true,
    "reason": "Verified sunny pines but 8.3s, tilted, near-static duplicate of 0278 spot.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0276",
    "file": "DJI_20261211125206_0276_D.MP4",
    "day": "Dec 11",
    "time": "12:52",
    "duration": "7.6s",
    "approxDuration": "0:10",
    "tier": "D",
    "rank": 2,
    "label": "Short clip",
    "tags": [
      "short",
      "tilted",
      "duplicate"
    ],
    "verified": true,
    "reason": "Verified sunny pines but 7.6s, heavily tilted duplicate of 0278 spot.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0298",
    "file": "DJI_20261211223345_0298_D.MP4",
    "day": "Dec 11",
    "time": "22:33",
    "duration": "0:07",
    "approxDuration": "0:07",
    "tier": "D",
    "rank": 3,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "7s, unverified, night timestamp.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0286",
    "file": "DJI_20261211141929_0286_D.MP4",
    "day": "Dec 11",
    "time": "14:19",
    "duration": "0:06",
    "approxDuration": "0:06",
    "tier": "D",
    "rank": 4,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~6s, unverified.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0289",
    "file": "DJI_20261211155157_0289_D.MP4",
    "day": "Dec 11",
    "time": "15:51",
    "duration": "0:06",
    "approxDuration": "0:06",
    "tier": "D",
    "rank": 5,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~6s, unverified.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0296",
    "file": "DJI_20261211173147_0296_D.MP4",
    "day": "Dec 11",
    "time": "17:31",
    "duration": "0:06",
    "approxDuration": "0:06",
    "tier": "D",
    "rank": 6,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~6s, unverified.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0297",
    "file": "DJI_20261211173158_0297_D.MP4",
    "day": "Dec 11",
    "time": "17:31",
    "duration": "0:06",
    "approxDuration": "0:06",
    "tier": "D",
    "rank": 7,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~6s, unverified.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0279",
    "file": "DJI_20261211135028_0279_D.MP4",
    "day": "Dec 11",
    "time": "13:50",
    "duration": "0:05",
    "approxDuration": "0:05",
    "tier": "D",
    "rank": 8,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~5s, unverified.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0299",
    "file": "DJI_20261213143152_0299_D.MP4",
    "day": "Dec 13",
    "time": "14:31",
    "duration": "0:05",
    "approxDuration": "0:05",
    "tier": "D",
    "rank": 9,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~5s, unverified.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0275",
    "file": "DJI_20261211125200_0275_D.MP4",
    "day": "Dec 11",
    "time": "12:52",
    "duration": "0:04",
    "approxDuration": "0:04",
    "tier": "D",
    "rank": 10,
    "label": "Short clip",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~4s, unverified.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0282",
    "file": "DJI_20261211140706_0282_D.MP4",
    "day": "Dec 11",
    "time": "14:07",
    "duration": "0:03",
    "approxDuration": "0:03",
    "tier": "D",
    "rank": 11,
    "label": "Short / accidental",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~3s, likely accidental.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  },
  {
    "clip": "0306",
    "file": "DJI_20261213162856_0306_D.MP4",
    "day": "Dec 13",
    "time": "16:28",
    "duration": "0:03",
    "approxDuration": "0:03",
    "tier": "D",
    "rank": 12,
    "label": "Short / accidental",
    "tags": [
      "short"
    ],
    "verified": false,
    "reason": "~3s, likely accidental.",
    "nextAction": "Exclude from showcase; keep in archive unless Sid confirms a keeper moment."
  }
];
