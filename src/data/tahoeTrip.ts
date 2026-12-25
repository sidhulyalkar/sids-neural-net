import type { VisualMotionEntry } from './visualMotion';

/**
 * Tahoe, December 2026 — curated public set.
 * Media origin: change MEDIA_BASE in this one file to move clips to a
 * media CDN/Blob origin later; every URL below derives from it.
 * Only frame-verified, public-safe clips are listed as curated entries.
 * The full 39-clip index is metadata only (no public video URLs).
 */
export const TAHOE_MEDIA_BASE = '/trips/tahoe-dec-2026';

export type TahoeClipIndexEntry = {
  clip: string;
  file: string;
  day: 'Dec 11' | 'Dec 13';
  time: string;
  approxDuration: string;
  note?: string;
};

export const tahoeCuratedClips: VisualMotionEntry[] = [
  {
    id: 'tahoe-0278', title: 'Sun through the pines',
    description: 'Palisades Tahoe (Olympic Valley), Dec 11, 12:52 pm · 32 sec. First-person glide between tall pines in bright sun, opening onto a wide, shadow-striped slope.',
    posterSrc: `${TAHOE_MEDIA_BASE}/0278.jpg`, alt: 'Sunlit snow between tall pine trees, seen from a skier point of view',
    durationSeconds: 32, aspectRatio: '16 / 9', capturedWith: 'DJI Osmo Action 4', location: 'Palisades Tahoe — Olympic Valley', date: '2026-12-11', tags: ['trees', 'sun', 'pov'], featured: true,
    sources: [{ src: `${TAHOE_MEDIA_BASE}/0278.mp4`, type: 'video/mp4', label: '720p' }],
  },
  {
    id: 'tahoe-0290', title: 'Quiet trees, late light',
    description: 'Palisades Tahoe (Olympic Valley), Dec 11, 4:36 pm · 43 sec. A shaded tree run in soft late-afternoon light, ski tips just visible at the bottom of the frame.',
    posterSrc: `${TAHOE_MEDIA_BASE}/0290.jpg`, alt: 'Shaded snow and pine trunks on a quiet tree run',
    durationSeconds: 43, aspectRatio: '16 / 9', capturedWith: 'DJI Osmo Action 4', location: 'Palisades Tahoe — Olympic Valley', date: '2026-12-11', tags: ['trees', 'pov'],
    sources: [{ src: `${TAHOE_MEDIA_BASE}/0290.mp4`, type: 'video/mp4', label: '720p' }],
  },
  {
    id: 'tahoe-0305', title: 'Off the ridge',
    description: 'Alpine Meadows, Dec 13, 4:21 pm · 61 sec. A steep, tree-lined slope with a sunlit ridge beyond, easing out onto a groomed roller.',
    posterSrc: `${TAHOE_MEDIA_BASE}/0305.jpg`, alt: 'Steep snowy slope with pine trees and a sunlit ridge beyond',
    durationSeconds: 61, aspectRatio: '16 / 9', capturedWith: 'DJI Osmo Action 4', location: 'Alpine Meadows (Palisades Tahoe)', date: '2026-12-13', tags: ['steep', 'trees', 'scenic'],
    sources: [{ src: `${TAHOE_MEDIA_BASE}/0305.mp4`, type: 'video/mp4', label: '720p' }],
  },
  {
    id: 'tahoe-0309', title: 'Between rock and pine',
    description: 'Alpine Meadows, Dec 13, 4:53 pm · 38 sec. Tracked snow threading past pines and exposed rock — the most technical line in the public set.',
    posterSrc: `${TAHOE_MEDIA_BASE}/0309.jpg`, alt: 'Tracked snow curving between pine trees and exposed rock',
    durationSeconds: 38, aspectRatio: '16 / 9', capturedWith: 'DJI Osmo Action 4', location: 'Alpine Meadows (Palisades Tahoe)', date: '2026-12-13', tags: ['trees', 'rock', 'pov'], featured: true,
    sources: [{ src: `${TAHOE_MEDIA_BASE}/0309.mp4`, type: 'video/mp4', label: '720p' }],
  },
  {
    id: 'tahoe-0307', title: 'The run home',
    description: 'Alpine Meadows, Dec 13, 4:40 pm · 30 sec. A groomed run easing down toward the base buildings and lifts as the day winds down.',
    posterSrc: `${TAHOE_MEDIA_BASE}/0307.jpg`, alt: 'Groomed ski run leading toward base buildings and chairlifts',
    durationSeconds: 30, aspectRatio: '16 / 9', capturedWith: 'DJI Osmo Action 4', location: 'Alpine Meadows (Palisades Tahoe)', date: '2026-12-13', tags: ['groomer', 'base'],
    sources: [{ src: `${TAHOE_MEDIA_BASE}/0307.mp4`, type: 'video/mp4', label: '720p' }],
  },
  {
    id: 'tahoe-0311', title: 'Last groomer',
    description: 'Alpine Meadows, Dec 13, 5:05 pm · 28 sec. Wide, corduroy-tracked snow with the base and forested hillside opening up ahead.',
    posterSrc: `${TAHOE_MEDIA_BASE}/0311.jpg`, alt: 'Wide groomed slope with forested hillside and base buildings ahead',
    durationSeconds: 28, aspectRatio: '16 / 9', capturedWith: 'DJI Osmo Action 4', location: 'Alpine Meadows (Palisades Tahoe)', date: '2026-12-13', tags: ['groomer', 'scenic'],
    sources: [{ src: `${TAHOE_MEDIA_BASE}/0311.mp4`, type: 'video/mp4', label: '720p' }],
  },
  {
    id: 'tahoe-0312', title: 'Golden hour traverse',
    description: 'Alpine Meadows, Dec 13, 5:12 pm · 45 sec. A snowboarder alongside at the start, then trees and sunlit peaks in the last light of the trip.',
    posterSrc: `${TAHOE_MEDIA_BASE}/0312.jpg`, alt: 'Snowy traverse through trees with sunlit mountain peaks beyond',
    durationSeconds: 45, aspectRatio: '16 / 9', capturedWith: 'DJI Osmo Action 4', location: 'Alpine Meadows (Palisades Tahoe)', date: '2026-12-13', tags: ['scenic', 'golden hour', 'trees'], featured: true,
    sources: [{ src: `${TAHOE_MEDIA_BASE}/0312.mp4`, type: 'video/mp4', label: '720p' }],
  },
];

export const tahoeClipIndex: TahoeClipIndexEntry[] = [
  { clip: '0275', file: 'DJI_20261211125200_0275_D.MP4', day: 'Dec 11', time: '12:52', approxDuration: '0:04' },
  { clip: '0276', file: 'DJI_20261211125206_0276_D.MP4', day: 'Dec 11', time: '12:52', approxDuration: '0:10' },
  { clip: '0277', file: 'DJI_20261211125217_0277_D.MP4', day: 'Dec 11', time: '12:52', approxDuration: '0:11' },
  { clip: '0278', file: 'DJI_20261211125232_0278_D.MP4', day: 'Dec 11', time: '12:52', approxDuration: '0:34', note: 'curated public clip above' },
  { clip: '0279', file: 'DJI_20261211135028_0279_D.MP4', day: 'Dec 11', time: '13:50', approxDuration: '0:05' },
  { clip: '0280', file: 'DJI_20261211135110_0280_D.MP4', day: 'Dec 11', time: '13:51', approxDuration: '1:04' },
  { clip: '0281', file: 'DJI_20261211135907_0281_D.MP4', day: 'Dec 11', time: '13:59', approxDuration: '1:11' },
  { clip: '0282', file: 'DJI_20261211140706_0282_D.MP4', day: 'Dec 11', time: '14:07', approxDuration: '0:03', note: 'likely accidental — skip' },
  { clip: '0283', file: 'DJI_20261211140912_0283_D.MP4', day: 'Dec 11', time: '14:09', approxDuration: '1:17' },
  { clip: '0284', file: 'DJI_20261211141127_0284_D.MP4', day: 'Dec 11', time: '14:11', approxDuration: '0:37' },
  { clip: '0285', file: 'DJI_20261211141754_0285_D.MP4', day: 'Dec 11', time: '14:17', approxDuration: '0:42' },
  { clip: '0286', file: 'DJI_20261211141929_0286_D.MP4', day: 'Dec 11', time: '14:19', approxDuration: '0:06' },
  { clip: '0287', file: 'DJI_20261211154813_0287_D.MP4', day: 'Dec 11', time: '15:48', approxDuration: '2:03' },
  { clip: '0288', file: 'DJI_20261211155022_0288_D.MP4', day: 'Dec 11', time: '15:50', approxDuration: '1:35' },
  { clip: '0289', file: 'DJI_20261211155157_0289_D.MP4', day: 'Dec 11', time: '15:51', approxDuration: '0:06' },
  { clip: '0290', file: 'DJI_20261211163628_0290_D.MP4', day: 'Dec 11', time: '16:36', approxDuration: '0:44', note: 'curated public clip above' },
  { clip: '0291', file: 'DJI_20261211165954_0291_D.MP4', day: 'Dec 11', time: '16:59', approxDuration: '0:33' },
  { clip: '0292', file: 'DJI_20261211171520_0292_D.MP4', day: 'Dec 11', time: '17:15', approxDuration: '0:16' },
  { clip: '0293', file: 'DJI_20261211171631_0293_D.MP4', day: 'Dec 11', time: '17:16', approxDuration: '1:47' },
  { clip: '0294', file: 'DJI_20261211171819_0294_D.MP4', day: 'Dec 11', time: '17:18', approxDuration: '0:57' },
  { clip: '0295', file: 'DJI_20261211171931_0295_D.MP4', day: 'Dec 11', time: '17:19', approxDuration: '10:13', note: 'long run' },
  { clip: '0296', file: 'DJI_20261211173147_0296_D.MP4', day: 'Dec 11', time: '17:31', approxDuration: '0:06' },
  { clip: '0297', file: 'DJI_20261211173158_0297_D.MP4', day: 'Dec 11', time: '17:31', approxDuration: '0:06' },
  { clip: '0298', file: 'DJI_20261211223345_0298_D.MP4', day: 'Dec 11', time: '22:33', approxDuration: '0:07' },
  { clip: '0299', file: 'DJI_20261213143152_0299_D.MP4', day: 'Dec 13', time: '14:31', approxDuration: '0:05' },
  { clip: '0300', file: 'DJI_20261213143157_0300_D.MP4', day: 'Dec 13', time: '14:31', approxDuration: '1:41' },
  { clip: '0301', file: 'DJI_20261213144623_0301_D.MP4', day: 'Dec 13', time: '14:46', approxDuration: '0:58' },
  { clip: '0302', file: 'DJI_20261213145638_0302_D.MP4', day: 'Dec 13', time: '14:56', approxDuration: '5:43', note: 'long run' },
  { clip: '0303', file: 'DJI_20261213154708_0303_D.MP4', day: 'Dec 13', time: '15:47', approxDuration: '5:46', note: 'long run' },
  { clip: '0304', file: 'DJI_20261213160028_0304_D.MP4', day: 'Dec 13', time: '16:00', approxDuration: '1:28' },
  { clip: '0305', file: 'DJI_20261213162139_0305_D.MP4', day: 'Dec 13', time: '16:21', approxDuration: '1:04', note: 'curated public clip above' },
  { clip: '0306', file: 'DJI_20261213162856_0306_D.MP4', day: 'Dec 13', time: '16:28', approxDuration: '0:03', note: 'likely accidental — skip' },
  { clip: '0307', file: 'DJI_20261213164029_0307_D.MP4', day: 'Dec 13', time: '16:40', approxDuration: '0:32', note: 'curated public clip above' },
  { clip: '0308', file: 'DJI_20261213165054_0308_D.MP4', day: 'Dec 13', time: '16:50', approxDuration: '1:56' },
  { clip: '0309', file: 'DJI_20261213165320_0309_D.MP4', day: 'Dec 13', time: '16:53', approxDuration: '0:40', note: 'curated public clip above' },
  { clip: '0310', file: 'DJI_20261213170256_0310_D.MP4', day: 'Dec 13', time: '17:02', approxDuration: '1:35' },
  { clip: '0311', file: 'DJI_20261213170535_0311_D.MP4', day: 'Dec 13', time: '17:05', approxDuration: '0:30', note: 'curated public clip above' },
  { clip: '0312', file: 'DJI_20261213171247_0312_D.MP4', day: 'Dec 13', time: '17:12', approxDuration: '0:47', note: 'curated public clip above' },
  { clip: '0313', file: 'DJI_20261213171436_0313_D.MP4', day: 'Dec 13', time: '17:14', approxDuration: '1:22' },
];
