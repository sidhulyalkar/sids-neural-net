'use client';

import { useEffect, useRef } from 'react';

/**
 * The flyer's art, generated from Sid's own listening. One ridgeline per year, 2016 at the top to now at the
 * bottom. Each line is a blend of a smooth sine (the melodic share of that year's likes) and an LFO-gated
 * square wobble (the dubstep share), so the picture literally turns from melodic to wub as his taste did.
 * Line height follows how much he liked that year; every show he went to is a peak at its date, and the
 * shows of the artist under the cursor glow amber.
 */

export type ArtYear = { year: number; likes: number; melodic: number; dubstep: number };
export type ArtShow = { id: string; year: number; at: number; weight: number };

const CYAN = '102, 227, 255';
const AMBER = '247, 198, 107';

export function FlyerArt({ years, shows, lit }: { years: ArtYear[]; shows: ArtShow[]; lit: Set<string> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const litRef = useRef(lit);
  const redraw = useRef<(() => void) | null>(null);

  useEffect(() => {
    litRef.current = lit;
    redraw.current?.();
  }, [lit]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    let reduce = false;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      reduce = false;
    }
    const maxLikes = Math.max(...years.map((y) => y.likes));
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      const t = reduce ? 0 : time / 1000;
      ctx.clearRect(0, 0, w, h);
      const n = years.length;
      const top = h * 0.02;
      const gap = (h * 0.94) / n;
      const lights = litRef.current;
      years.forEach((y, i) => {
        const base = top + gap * (i + 0.9);
        const amp = gap * (0.5 + 1.3 * Math.sqrt(y.likes / maxLikes));
        const mel = y.likes ? y.melodic / y.likes : 0;
        const dub = y.likes ? y.dubstep / y.likes : 0;
        const yearShows = shows.filter((s) => s.year === y.year);
        const hot = yearShows.some((s) => lights.has(s.id));
        const pts: [number, number][] = [];
        const steps = Math.max(120, Math.round(w / 3));
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const env = Math.sin(Math.PI * u) ** 1.5;
          const smooth = Math.sin(u * 14 + t * 0.6 + i) * 0.5 + Math.sin(u * 31 - t * 0.4) * 0.2;
          const lfo = Math.sin(u * (6 + i) + t * 1.7);
          const wob = Math.sign(Math.sin(u * 90 + t * 3)) * Math.abs(lfo) * 0.8;
          let v = (mel * smooth + dub * wob + (1 - mel - dub) * smooth * 0.6) * 0.35;
          for (const s of yearShows) {
            const d = (u - s.at) / 0.012;
            v += Math.exp(-d * d) * (0.55 + 0.45 * s.weight) * (lights.has(s.id) ? 1.6 : 1);
          }
          pts.push([u * w, base - env * amp * Math.max(0, v + 0.05)]);
        }
        ctx.beginPath();
        ctx.moveTo(0, base);
        for (const [x, yy] of pts) ctx.lineTo(x, yy);
        ctx.lineTo(w, base);
        ctx.closePath();
        ctx.fillStyle = 'rgba(5, 7, 12, 0.92)';
        ctx.fill();
        ctx.beginPath();
        pts.forEach(([x, yy], k) => (k ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy)));
        ctx.lineWidth = hot ? 1.6 : 1;
        ctx.strokeStyle = hot ? `rgba(${AMBER}, 0.95)` : `rgba(${CYAN}, ${0.25 + 0.5 * (i / n)})`;
        ctx.stroke();
        ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = hot ? `rgba(${AMBER}, 0.9)` : 'rgba(255,255,255,0.28)';
        ctx.fillText(String(y.year), 6, base - 3);
      });
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    resize();
    redraw.current = reduce ? () => draw(0) : null;
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(el);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      redraw.current = null;
    };
  }, [years, shows]);

  return <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />;
}
