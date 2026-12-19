'use client';

import { useEffect, useRef, useState, type CSSProperties, type MutableRefObject } from 'react';
import { createRenderer, sceneFor, type Inks } from './shaders';

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * A live shader scene for one year, filling its parent. Renders at reduced resolution (the scenes are soft),
 * only while on screen and the tab is visible, and draws a single still frame under reduced motion.
 * Calls `onFail` when WebGL isn't available so the caller can keep its SVG art instead.
 */
export function ShaderScene({
  year,
  inks,
  pointer,
  scale = 0.6,
  className = '',
  style,
  onFail,
}: {
  year: number;
  inks: Inks;
  pointer?: MutableRefObject<[number, number]>;
  scale?: number;
  className?: string;
  style?: CSSProperties;
  onFail?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const r = createRenderer(canvas);
    if (!r) {
      onFail?.();
      return;
    }
    const scene = sceneFor(year);
    const still = reduced();
    let raf = 0;
    let visible = true;
    const start = performance.now() - 7000;
    const fit = () => {
      const b = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      r.size(b.width * dpr * scale, b.height * dpr * scale);
    };
    const frame = (now: number) => {
      r.draw({ time: still ? 7 : (now - start) / 1000, scene, inks, mouse: pointer?.current });
      if (!ready) setReady(true);
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };
    fit();
    kick();
    const ro = new ResizeObserver(() => {
      fit();
      if (still) kick();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(canvas);
    const vis = () => !document.hidden && visible && kick();
    document.addEventListener('visibilitychange', vis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      r.dispose();
    };
    // ready is only read to avoid redundant state sets
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, inks.bg, inks.ink, inks.acc, inks.i1, inks.i2, inks.i3, scale]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'} ${className}`} style={style} />;
}

/* ---------- stills for the gallery: one context renders every year once, then lets go ---------- */

const cache = new Map<number, string>();
let failed = false;
let running: Promise<void> | null = null;
const listeners = new Set<() => void>();

function renderStills(jobs: { year: number; inks: Inks }[]) {
  if (running || failed) return running;
  running = new Promise<void>((resolve) => {
    const canvas = document.createElement('canvas');
    const r = createRenderer(canvas, true);
    if (!r) {
      failed = true;
      listeners.forEach((l) => l());
      return resolve();
    }
    r.size(420, 560);
    const todo = jobs.filter((j) => !cache.has(j.year));
    const step = () => {
      const j = todo.shift();
      if (!j) {
        r.dispose();
        return resolve();
      }
      r.draw({ time: 7, scene: sceneFor(j.year), inks: j.inks });
      cache.set(j.year, canvas.toDataURL('image/jpeg', 0.86));
      listeners.forEach((l) => l());
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
      if (idle) idle(step);
      else setTimeout(step, 16);
    };
    step();
  });
  return running;
}

/** Still frames of every year's scene, keyed by year; `failed` means fall back to SVG art. */
export function useShaderStills(jobs: { year: number; inks: Inks }[]) {
  const [, bump] = useState(0);
  useEffect(() => {
    const l = () => bump((n) => n + 1);
    listeners.add(l);
    const id = setTimeout(() => renderStills(jobs), 60);
    return () => {
      clearTimeout(id);
      listeners.delete(l);
    };
    // jobs are static per page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { stills: cache, failed };
}
