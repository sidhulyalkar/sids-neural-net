'use client';

import { useState } from 'react';
import type { ArtistLinks } from '@/src/data/artistLinks';
import type { GalleryArtist } from './LineupGallery';

type LinkItem = { label: string; href: string; verified: boolean };

const enc = encodeURIComponent;

/**
 * Every outbound link for one artist. Profiles come from Wikidata or MusicBrainz, matched on the
 * artist's exact Spotify ID (or from a SoundCloud upload Sid liked), and are marked verified.
 * Anything we couldn't confirm is a search, labelled as one, never a guessed handle.
 */
export function linksFor(a: GalleryArtist, l: ArtistLinks | undefined): { listen: LinkItem[]; follow: LinkItem[]; dig: LinkItem[] } {
  const listen: LinkItem[] = [{ label: 'Spotify', href: `https://open.spotify.com/artist/${a.spotify}`, verified: true }];
  if (a.verified) listen.push({ label: 'SoundCloud', href: a.soundcloudUrl, verified: true });
  else if (l?.sc) listen.push({ label: 'SoundCloud', href: `https://soundcloud.com/${l.sc}`, verified: true });
  else listen.push({ label: 'SoundCloud', href: `https://soundcloud.com/search/people?q=${enc(a.name)}`, verified: false });
  if (l?.yt) listen.push({ label: 'YouTube', href: `https://www.youtube.com/channel/${l.yt}`, verified: true });
  else if (l?.yth) listen.push({ label: 'YouTube', href: `https://www.youtube.com/${l.yth}`, verified: true });
  listen.push({ label: l?.yt || l?.yth ? 'Live sets' : 'YouTube sets', href: `https://www.youtube.com/results?search_query=${enc(`${a.name} live set`)}`, verified: false });
  if (l?.bc) listen.push({ label: 'Bandcamp', href: `https://${l.bc}.bandcamp.com`, verified: true });

  const follow: LinkItem[] = [];
  if (l?.ig) follow.push({ label: 'Instagram', href: `https://www.instagram.com/${l.ig}/`, verified: true });
  if (l?.x) follow.push({ label: 'X', href: `https://x.com/${l.x}`, verified: true });
  if (l?.tt) follow.push({ label: 'TikTok', href: `https://www.tiktok.com/@${l.tt}`, verified: true });
  if (l?.web) follow.push({ label: 'Website', href: `https://${l.web}`, verified: true });

  const dig: LinkItem[] = [];
  if (l?.wp) dig.push({ label: 'Wikipedia', href: `https://en.wikipedia.org/wiki/${l.wp}`, verified: true });
  dig.push({ label: 'Upcoming shows', href: `https://www.songkick.com/search?query=${enc(a.name)}&type=artists`, verified: false });
  if (l?.mb) dig.push({ label: 'MusicBrainz', href: `https://musicbrainz.org/artist/${l.mb}`, verified: true });
  else if (l?.wd) dig.push({ label: 'Wikidata', href: `https://www.wikidata.org/wiki/${l.wd}`, verified: true });
  return { listen, follow, dig };
}

function Chips({ title, items }: { title: string; items: LinkItem[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="m-0 font-mono text-[9px] uppercase tracking-[0.18em] opacity-50">{title}</p>
      <ul className="m-0 mt-1.5 flex list-none flex-wrap gap-1.5 p-0">
        {items.map((it) => (
          <li key={it.label}>
            <a
              href={it.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition hover:brightness-125"
              style={{ boxShadow: `inset 0 0 0 1px color-mix(in srgb, var(--acc) ${it.verified ? 70 : 30}%, transparent)`, color: it.verified ? 'var(--acc)' : 'inherit' }}
              title={it.verified ? 'Official profile' : 'A search: no profile confirmed yet'}
            >
              {it.label}
              <span aria-hidden className="opacity-60">
                {it.verified ? '↗' : '⌕'}
              </span>
              <span className="sr-only">{it.verified ? '(official, opens in a new tab)' : '(search, opens in a new tab)'}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ArtistCard({ a, year, links, onYears, onJump }: { a: GalleryArtist; year: number; links?: ArtistLinks; onYears: number[]; onJump: (year: number) => void }) {
  const [player, setPlayer] = useState<'track' | 'top' | null>(null);
  const L = linksFor(a, links);
  const tierLabel = a.tier === 'headline' ? 'headliner' : a.tier === 'under' ? 'undercard' : `${a.tier} line`;
  return (
    <div className="grid gap-6 sm:grid-cols-[1fr_1.15fr]">
      <div>
        <p className="m-0 font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--acc)' }}>
          {tierLabel} · {year}
        </p>
        <h3 className="m-0 mt-1 text-2xl font-light tracking-tight">{a.name}</h3>
        <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-[13px] opacity-85">
          {a.wrappedRank && (
            <li>
              #{a.wrappedRank} in my {year} Wrapped{a.wrappedSongs && a.wrappedSongs > 1 ? `, ${a.wrappedSongs} songs in the top 100` : ''}
            </li>
          )}
          {a.isNew && <li>First saved to my library in {year}</li>}
          {a.live.map((c) => (
            <li key={c.id}>
              Seen live:{' '}
              <a href={`/concerts#${c.id}`} className="underline decoration-dotted underline-offset-4" style={{ color: 'var(--acc)' }}>
                {c.title}
              </a>
            </li>
          ))}
          {onYears.length > 1 && (
            <li className="flex flex-wrap items-center gap-1">
              <span className="mr-1">On my bill in</span>
              {onYears.map((y) => (
                <button
                  key={y}
                  type="button"
                  disabled={y === year}
                  onClick={() => onJump(y)}
                  className="px-1.5 py-0.5 font-mono text-[10px] disabled:opacity-100"
                  style={{ boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--acc) 50%, transparent)', background: y === year ? 'var(--acc)' : undefined, color: y === year ? 'var(--bg)' : undefined }}
                  aria-label={y === year ? `${y}, this flyer` : `Open ${y} with ${a.name}`}
                >
                  {y}
                </button>
              ))}
            </li>
          )}
        </ul>
        <div className="mt-4 space-y-3">
          <Chips title="Listen" items={L.listen} />
          <Chips title="Follow" items={L.follow} />
          <Chips title="Dig deeper" items={L.dig} />
        </div>
      </div>
      <div>
        <div className="flex flex-wrap gap-2">
          {a.trackId && (
            <button
              type="button"
              onClick={() => setPlayer(player === 'track' ? null : 'track')}
              aria-pressed={player === 'track'}
              className="border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] hover:brightness-125"
              style={{ borderColor: 'color-mix(in srgb, var(--acc) 60%, transparent)', color: 'var(--acc)' }}
            >
              ▶ {a.trackTitle ? `My ${year} favorite` : `Saved in ${year}`}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPlayer(player === 'top' ? null : 'top')}
            aria-pressed={player === 'top'}
            className="border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] hover:brightness-125"
            style={{ borderColor: 'color-mix(in srgb, var(--acc) 60%, transparent)', color: 'var(--acc)' }}
          >
            ▶ Their top tracks
          </button>
        </div>
        {a.trackTitle && <p className="m-0 mt-2 text-[13px] opacity-75">{a.trackTitle}</p>}
        {player && (
          <iframe
            key={player}
            title={player === 'track' ? `Spotify: ${a.trackTitle ?? a.name}` : `Spotify: ${a.name} top tracks`}
            src={player === 'track' && a.trackId ? `https://open.spotify.com/embed/track/${a.trackId}?utm_source=generator&theme=0` : `https://open.spotify.com/embed/artist/${a.spotify}?utm_source=generator&theme=0`}
            width="100%"
            height={player === 'track' ? 152 : 352}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="mt-3 block w-full rounded-xl border-0"
          />
        )}
      </div>
    </div>
  );
}
