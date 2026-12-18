export type VisualMotionSource = {
  src: string;
  type: 'video/mp4' | 'video/webm' | 'application/vnd.apple.mpegurl';
  label: string;
  width?: number;
  height?: number;
  bitrateMbps?: number;
};

export type VisualMotionEntry = {
  id: string;
  title: string;
  description?: string;
  posterSrc: string;
  alt: string;
  durationSeconds: number;
  aspectRatio: `${number} / ${number}`;
  capturedWith?: string;
  location?: string;
  date?: string;
  tags?: string[];
  featured?: boolean;
  sources: VisualMotionSource[];
};

/**
 * Curated motion records for the Visual Cortex.
 *
 * Keep this manifest explicit rather than crawling public assets during builds.
 * Source videos should be prepared outside the Next build with
 * scripts/prepare-visual-motion.py, then committed or uploaded to the chosen
 * media origin and referenced here. No footage is invented or auto-published.
 */
export const visualMotion: VisualMotionEntry[] = [
  {
    id: 'blue-whale-los-cabos',
    title: 'Blue whale, Los Cabos',
    description:
      'A blue whale surfacing off Baja California Sur: the long roll of its mottled back, the tiny dorsal fin, then the dive. Cropped to the whale and slowed to half speed.',
    posterSrc: '/marine/blue-whale.jpg',
    alt: 'A blue whale’s mottled back breaking the surface in front of the Los Cabos coastline',
    durationSeconds: 14.5,
    aspectRatio: '1920 / 742',
    capturedWith: 'iPhone 16 Pro · 60 fps',
    location: 'Los Cabos, Mexico',
    date: '2025-12-21',
    tags: ['ocean', 'whale'],
    featured: true,
    sources: [{ src: '/marine/blue-whale.mp4', type: 'video/mp4', label: '1080p', width: 1920, height: 742 }],
  },
];
