"use client";

import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { LineupArtist, Theme, Tier } from "@/src/data/lineups";
import { YearArt } from "./YearArt";

export type GalleryArtist = LineupArtist & {
  soundcloudUrl: string;
  verified: boolean;
};
export type GalleryYear = {
  year: number;
  theme: Theme;
  tiers: { tier: Tier; artists: GalleryArtist[] }[];
  stats: {
    adds: number;
    newArtists: number;
    shows: number;
    wrappedTop?: { title: string; artist: string; trackId: string };
  };
  wrappedPlaylist?: string;
  prep: {
    playlistId: string;
    tracks: number;
    concertId: string;
    concertTitle: string;
  }[];
  sources: ("wrapped" | "library" | "shows")[];
};
export type Resident = { name: string; spotify: string; years: number[] };

const FONT: Record<Theme["font"], CSSProperties> = {
  grotesk: {
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
    letterSpacing: "-0.02em",
    textTransform: "uppercase",
  },
  serif: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontStyle: "italic",
  },
  mono: {
    fontFamily: "var(--font-geist-mono), monospace",
    textTransform: "uppercase",
    letterSpacing: "-0.03em",
  },
  condensed: {
    fontFamily:
      '"Arial Narrow", "Roboto Condensed", "Helvetica Neue", var(--font-geist-sans), sans-serif',
    fontStretch: "condensed",
    textTransform: "uppercase",
    letterSpacing: "-0.01em",
  },
  rounded: {
    fontFamily:
      'ui-rounded, "SF Pro Rounded", Nunito, var(--font-geist-sans), sans-serif',
    fontWeight: 600,
  },
};

const TIER: Record<Tier, string> = {
  headline: "text-[clamp(1.7rem,5.4vw,3.6rem)] font-bold leading-[0.95]",
  second: "text-[clamp(1.05rem,2.7vw,1.75rem)] font-semibold leading-tight",
  third: "text-[clamp(0.85rem,1.7vw,1.1rem)] leading-snug",
  under: "text-[11px] leading-6 sm:text-[12px]",
};
const TIER_GAP: Record<Tier, string> = {
  headline: "gap-x-6 gap-y-1",
  second: "gap-x-5 gap-y-1",
  third: "gap-x-4",
  under: "gap-x-3",
};
const TIER_ALPHA: Record<Tier, number> = {
  headline: 1,
  second: 0.9,
  third: 0.72,
  under: 0.55,
};

const SOURCE: Record<GalleryYear["sources"][number], string> = {
  wrapped: "Spotify Wrapped",
  library: "songs I saved",
  shows: "shows",
};

const spotifyArtist = (id: string) => `https://open.spotify.com/artist/${id}`;
const spotifyPlaylist = (id: string) =>
  `https://open.spotify.com/playlist/${id}`;
const spotifyEmbed = (id: string) =>
  `https://open.spotify.com/embed/track/${id}?utm_source=generator&theme=0`;

function Flyer({ y, compact }: { y: GalleryYear; compact?: boolean }) {
  const t = y.theme;
  const heads = y.tiers[0]?.artists ?? [];
  const seconds = y.tiers[1]?.artists ?? [];
  const more =
    y.tiers.slice(1).reduce((n, tr) => n + tr.artists.length, 0) -
    (compact ? seconds.length : 0);
  return (
    <div
      className="relative flex aspect-[3/4] flex-col overflow-hidden p-5 text-left"
      style={{ background: t.bg, color: t.ink }}
    >
      <YearArt year={y.year} theme={t} density={compact ? 0.7 : 1} />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-3/5"
        style={{
          background: `linear-gradient(to bottom, transparent, ${t.bg}e6 45%, ${t.bg})`,
        }}
      />
      <div
        className="relative flex items-start justify-between font-mono text-[9px] uppercase tracking-[0.24em]"
        style={{ color: t.accent }}
      >
        <span>{t.name}</span>
        <span>{y.year}</span>
      </div>
      <div className="relative mt-auto">
        <ul
          className="m-0 list-none space-y-0.5 p-0 text-[clamp(1.15rem,2.4vw,1.6rem)] font-bold leading-[1.02]"
          style={FONT[t.font]}
        >
          {heads.map((a) => (
            <li key={a.key}>{a.name}</li>
          ))}
        </ul>
        <p
          className="m-0 mt-2 text-[11px] leading-5 opacity-70"
          style={FONT[t.font]}
        >
          {seconds.map((a) => a.name).join(" · ")}
        </p>
        <p className="m-0 mt-3 font-mono text-[9px] uppercase tracking-[0.2em] opacity-50">
          + {more} more ·{" "}
          {y.stats.shows
            ? `${y.stats.shows} show${y.stats.shows > 1 ? "s" : ""}`
            : "no shows"}
        </p>
      </div>
    </div>
  );
}

export function LineupGallery({
  years,
  residents,
}: {
  years: GalleryYear[];
  residents: Resident[];
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const idx = years.findIndex((y) => y.year === open);
  const y = idx >= 0 ? years[idx] : null;

  const show = useCallback(
    (year: number | null, artist: string | null = null) => {
      if (year !== null && open === null)
        returnTo.current = document.activeElement as HTMLElement;
      setOpen(year);
      setPicked(artist);
      setPlaying(null);
      const hash = year === null ? "" : `#y${year}`;
      if (typeof window !== "undefined" && window.location.hash !== hash) {
        window.history.replaceState(null, "", hash || window.location.pathname);
      }
      if (year === null) requestAnimationFrame(() => returnTo.current?.focus());
    },
    [open],
  );

  // Open the year in the address bar (/lineups#y2019) on first load.
  useEffect(() => {
    const m = /^#y(\d{4})$/.exec(window.location.hash);
    if (!m || !years.some((x) => x.year === Number(m[1]))) return;
    const id = requestAnimationFrame(() => setOpen(Number(m[1])));
    return () => cancelAnimationFrame(id);
  }, [years]);

  useEffect(() => {
    if (open === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") show(null);
      if (e.key === "ArrowRight" && idx < years.length - 1)
        show(years[idx + 1].year);
      if (e.key === "ArrowLeft" && idx > 0) show(years[idx - 1].year);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, idx, years, show]);

  const card = useMemo(
    () =>
      y?.tiers.flatMap((t) => t.artists).find((a) => a.spotify === picked) ??
      null,
    [y, picked],
  );

  return (
    <>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 lg:grid-cols-4">
        {[...years].reverse().map((yr) => (
          <li key={yr.year}>
            <button
              type="button"
              onClick={() => show(yr.year)}
              aria-label={`Open the ${yr.year} lineup: ${yr.theme.name}`}
              className="group block w-full border border-white/10 transition duration-300 hover:-translate-y-1 hover:border-white/30 focus-visible:-translate-y-1 motion-reduce:transform-none"
            >
              <Flyer y={yr} compact />
            </button>
          </li>
        ))}
      </ul>

      {residents.length > 0 && (
        <section className="mt-16" aria-labelledby="residents-title">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan/70">
            residents
          </p>
          <h2
            id="residents-title"
            className="m-0 mt-2 text-2xl font-light tracking-tight text-white"
          >
            On the most bills
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-text-secondary">
            The artists who keep coming back. Pick a year to open that flyer
            with them selected.
          </p>
          <ul className="m-0 mt-6 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2">
            {residents.map((r) => (
              <li
                key={r.spotify}
                className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/6 pb-2"
              >
                <a
                  href={spotifyArtist(r.spotify)}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-[9rem] text-[15px] text-white/85 hover:text-cyan"
                >
                  {r.name}
                </a>
                <span className="flex flex-wrap gap-1">
                  {r.years.map((yr) => {
                    const th = years.find((x) => x.year === yr)!.theme;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => show(yr, r.spotify)}
                        className="px-1.5 py-0.5 font-mono text-[10px] tracking-wide transition hover:brightness-125"
                        style={{
                          background: th.bg,
                          color: th.accent,
                          boxShadow: `inset 0 0 0 1px ${th.accent}40`,
                        }}
                        aria-label={`${r.name} on the ${yr} lineup`}
                      >
                        {String(yr).slice(2)}
                      </button>
                    );
                  })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {y &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] overflow-y-auto bg-black/80 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && show(null)}
            role="presentation"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="lineup-title"
              className="relative mx-auto my-4 w-[min(100%-1.5rem,58rem)] sm:my-10"
              style={{ background: y.theme.bg, color: y.theme.ink }}
            >
              <div
                className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.18em] sm:px-6"
                style={{ background: `${y.theme.bg}e6` }}
              >
                <button
                  type="button"
                  disabled={idx <= 0}
                  onClick={() => show(years[idx - 1].year)}
                  className="disabled:opacity-20 hover:opacity-100"
                  style={{ color: y.theme.accent }}
                >
                  ← {idx > 0 ? years[idx - 1].year : ""}
                </button>
                <span className="hidden gap-1 sm:flex" aria-label="Years">
                  {years.map((x) => (
                    <button
                      key={x.year}
                      type="button"
                      onClick={() => show(x.year)}
                      aria-current={x.year === y.year}
                      aria-label={String(x.year)}
                      className="h-1.5 w-4 transition"
                      style={{
                        background:
                          x.year === y.year
                            ? y.theme.accent
                            : `${y.theme.ink}30`,
                      }}
                    />
                  ))}
                </span>
                <span className="flex items-center gap-4">
                  <button
                    type="button"
                    disabled={idx >= years.length - 1}
                    onClick={() => show(years[idx + 1].year)}
                    className="disabled:opacity-20"
                    style={{ color: y.theme.accent }}
                  >
                    {idx < years.length - 1 ? years[idx + 1].year : ""} →
                  </button>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => show(null)}
                    aria-label="Close"
                    className="text-base leading-none opacity-70 hover:opacity-100"
                  >
                    ✕
                  </button>
                </span>
              </div>

              <div className="relative overflow-hidden px-5 pb-8 pt-6 text-center sm:px-12 sm:pt-10">
                <div aria-hidden="true" className="absolute inset-0 opacity-70">
                  <YearArt year={y.year} theme={y.theme} />
                </div>
                <div
                  className="relative"
                  style={{
                    background: `radial-gradient(ellipse 70% 60% at 50% 55%, ${y.theme.bg}d9 35%, transparent 80%)`,
                  }}
                >
                  <p
                    className="m-0 font-mono text-[10px] uppercase tracking-[0.3em]"
                    style={{ color: y.theme.accent }}
                  >
                    sid hulyalkar presents · {y.year}
                  </p>
                  <h2
                    id="lineup-title"
                    className="m-0 mt-3 text-[clamp(2rem,6vw,3.6rem)] font-bold leading-none"
                    style={{ ...FONT[y.theme.font], color: y.theme.accent }}
                  >
                    {y.theme.name}
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl text-[13px] leading-6 opacity-75">
                    {y.theme.tagline}
                  </p>

                  <div className="mt-8 space-y-4">
                    {y.tiers.map((tier) => (
                      <ul
                        key={tier.tier}
                        className={`m-0 flex list-none flex-wrap items-baseline justify-center p-0 ${TIER_GAP[tier.tier]} ${TIER[tier.tier]}`}
                        style={{
                          ...FONT[y.theme.font],
                          ...(tier.tier === "under"
                            ? { textTransform: "none", fontStyle: "normal" }
                            : {}),
                        }}
                      >
                        {tier.artists.map((a) => {
                          const on = picked === a.spotify;
                          return (
                            <li key={a.key}>
                              <button
                                type="button"
                                onClick={() => {
                                  setPicked(on ? null : a.spotify);
                                  setPlaying(null);
                                }}
                                aria-pressed={on}
                                aria-controls="lineup-card"
                                className="relative transition-colors hover:opacity-100"
                                style={{
                                  color: on ? y.theme.accent : y.theme.ink,
                                  opacity: on ? 1 : TIER_ALPHA[tier.tier],
                                }}
                              >
                                {a.name}
                                {a.live.length > 0 && (
                                  <span
                                    aria-label="seen live that year"
                                    className="ml-1 inline-block h-1.5 w-1.5 -translate-y-[0.4em] rounded-full align-middle"
                                    style={{ background: y.theme.accent }}
                                  />
                                )}
                                {a.isNew && (
                                  <sup
                                    aria-label="new to my library that year"
                                    className="ml-0.5 text-[0.5em]"
                                    style={{ color: y.theme.accent }}
                                  >
                                    ✦
                                  </sup>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ))}
                  </div>

                  <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.2em] opacity-45">
                    ● seen live that year · ✦ new to my library · billed from{" "}
                    {y.sources.map((s) => SOURCE[s]).join(" + ")}
                  </p>
                </div>
              </div>

              <div
                id="lineup-card"
                aria-live="polite"
                className="border-t px-5 py-6 sm:px-10"
                style={{
                  borderColor: `${y.theme.ink}20`,
                  background: "#00000040",
                }}
              >
                {card ? (
                  <div className="grid gap-6 sm:grid-cols-[1fr_1.15fr]">
                    <div>
                      <p
                        className="m-0 font-mono text-[10px] uppercase tracking-[0.2em]"
                        style={{ color: y.theme.accent }}
                      >
                        {card.tier === "headline"
                          ? "headliner"
                          : card.tier === "under"
                            ? "undercard"
                            : `${card.tier} line`}{" "}
                        · {y.year}
                      </p>
                      <h3 className="m-0 mt-1 text-2xl font-light tracking-tight">
                        {card.name}
                      </h3>
                      <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-[13px] opacity-80">
                        {card.wrappedRank && (
                          <li>
                            #{card.wrappedRank} in my {y.year} Wrapped
                            {card.wrappedSongs && card.wrappedSongs > 1
                              ? `, ${card.wrappedSongs} songs in the top 100`
                              : ""}
                          </li>
                        )}
                        {card.isNew && (
                          <li>First saved to my library in {y.year}</li>
                        )}
                        {card.live.map((c) => (
                          <li key={c.id}>
                            Seen live:{" "}
                            <a
                              href={`/concerts#${c.id}`}
                              className="underline decoration-dotted underline-offset-4 hover:opacity-100"
                              style={{ color: y.theme.accent }}
                            >
                              {c.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-4 flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-[0.16em]">
                        <a
                          href={spotifyArtist(card.spotify)}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: y.theme.accent }}
                        >
                          Spotify ↗
                        </a>
                        <a
                          href={card.soundcloudUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: y.theme.accent }}
                        >
                          {card.verified
                            ? "SoundCloud ↗"
                            : "Find on SoundCloud ↗"}
                        </a>
                      </p>
                    </div>
                    <div>
                      {card.trackId &&
                        (playing === card.spotify ? (
                          <iframe
                            title={`Spotify player: ${card.trackTitle ?? card.name}`}
                            src={spotifyEmbed(card.trackId)}
                            width="100%"
                            height="152"
                            loading="lazy"
                            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                            className="block w-full rounded-xl border-0"
                          />
                        ) : (
                          <>
                            <p className="m-0 font-mono text-[9px] uppercase tracking-[0.18em] opacity-45">
                              {card.trackTitle
                                ? `my most played of theirs in ${y.year}`
                                : `saved in ${y.year}`}
                            </p>
                            {card.trackTitle && (
                              <p className="m-0 mt-1 text-[14px] opacity-85">
                                {card.trackTitle}
                              </p>
                            )}
                            <button
                              type="button"
                              onClick={() => setPlaying(card.spotify)}
                              className="mt-3 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] hover:brightness-125"
                              style={{
                                borderColor: `${y.theme.accent}80`,
                                color: y.theme.accent,
                              }}
                            >
                              ▶ Play it here
                            </button>
                          </>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-[1.3fr_1fr]">
                    <div>
                      <p className="m-0 text-[13px] leading-6 opacity-65">
                        Pick any name for why they are on the bill, the shows
                        that year, and a song to play.
                      </p>
                      {y.stats.wrappedTop && (
                        <p className="m-0 mt-3 text-[13px] leading-6 opacity-80">
                          Song of the year:{" "}
                          <span style={{ color: y.theme.accent }}>
                            {y.stats.wrappedTop.title}
                          </span>
                          , {y.stats.wrappedTop.artist}
                        </p>
                      )}
                      {y.prep.map((p) => (
                        <p
                          key={p.playlistId}
                          className="m-0 mt-2 text-[13px] leading-6 opacity-80"
                        >
                          Before{" "}
                          <a
                            href={`/concerts#${p.concertId}`}
                            className="underline decoration-dotted underline-offset-4"
                            style={{ color: y.theme.accent }}
                          >
                            {p.concertTitle}
                          </a>{" "}
                          I made{" "}
                          <a
                            href={spotifyPlaylist(p.playlistId)}
                            target="_blank"
                            rel="noreferrer"
                            className="underline decoration-dotted underline-offset-4"
                          >
                            a {p.tracks}-song prep playlist ↗
                          </a>
                        </p>
                      ))}
                    </div>
                    <dl className="m-0 grid grid-cols-3 gap-3 self-start">
                      {(
                        [
                          [y.stats.adds.toLocaleString("en-US"), "songs saved"],
                          [
                            String(y.stats.shows),
                            y.stats.shows === 1 ? "show" : "shows",
                          ],
                          [String(y.stats.newArtists), "new favorites"],
                        ] as const
                      ).map(([v, l]) => (
                        <div key={l} className="flex flex-col-reverse">
                          <dt className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] opacity-45">
                            {l}
                          </dt>
                          <dd className="m-0 text-2xl font-extralight">{v}</dd>
                        </div>
                      ))}
                      {y.wrappedPlaylist && (
                        <a
                          href={spotifyPlaylist(y.wrappedPlaylist)}
                          target="_blank"
                          rel="noreferrer"
                          className="col-span-3 font-mono text-[10px] uppercase tracking-[0.16em]"
                          style={{ color: y.theme.accent }}
                        >
                          My top songs {y.year} on Spotify ↗
                        </a>
                      )}
                    </dl>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
