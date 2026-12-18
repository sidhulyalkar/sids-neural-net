'use client';

import { scEmbed } from '@/src/data/music';

/** SoundCloud's own player for one track. Loaded only when a visitor presses play. */
export function SoundCloudPlayer({ path, title, autoplay = true }: { path: string; title: string; autoplay?: boolean }) {
  return (
    <iframe
      title={`SoundCloud player: ${title}`}
      src={scEmbed(path, autoplay)}
      width="100%"
      height="120"
      loading="lazy"
      allow="autoplay"
      className="mt-3 block w-full border-0"
    />
  );
}
