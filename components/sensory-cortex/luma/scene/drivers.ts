import { hash01 } from './seed';
import type { LightingMotion, Rgb } from './types';

/**
 * The strip and the galaxy do not share a phase.
 * The strip pattern is a local stand-in for a historically programmable run.
 * The galaxy is self-driven: it has no command argument and must not be fed a frame.
 */
export const STRIP_WAVE_RATE = 0.62;
export const GALAXY_HUE_RATE = 0.045;
export const GALAXY_PHASE_OFFSET = 1.7;

const CYAN: Rgb = [0.4, 0.89, 1];
const VIOLET: Rgb = [0.65, 0.55, 0.98];
const ROSE: Rgb = [1, 0.48, 0.64];

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function palette(u: number): Rgb {
  const wrapped = ((u % 1) + 1) % 1;
  if (wrapped < 0.5) return mix(CYAN, VIOLET, wrapped * 2);
  return mix(VIOLET, ROSE, (wrapped - 0.5) * 2);
}

export function resolveLightingMotion(reducedMotion: boolean, paused: boolean): LightingMotion {
  return reducedMotion || paused ? 'stopped' : 'playing';
}

export function resolveCameraMode(reducedMotion: boolean): 'snap' | 'orbit' {
  return reducedMotion ? 'snap' : 'orbit';
}

/** sRGB 0–1. `elapsedSeconds` is ignored while motion is stopped. */
export function perimeterStripSample(index: number, count: number, elapsedSeconds: number, motion: LightingMotion): Rgb {
  const u = index / Math.max(1, count - 1);
  const t = motion === 'stopped' ? 0 : elapsedSeconds;
  const wave = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(u * Math.PI * 3 + t * STRIP_WAVE_RATE));
  const base = palette(u * 0.85 + t * 0.03);
  return [base[0] * wave, base[1] * wave, base[2] * wave];
}

/**
 * Self-driven galaxy sample. There is no device-command parameter.
 * Callers must not route a lighting frame into this function.
 */
export function galaxySelfDrivenSample(index: number, elapsedSeconds: number, motion: LightingMotion): { color: Rgb; twinkle: number } {
  const identity = hash01(index + 17);
  const t = motion === 'stopped' ? 0 : elapsedSeconds;
  const hue = identity * 0.55 + (t + GALAXY_PHASE_OFFSET) * GALAXY_HUE_RATE;
  const twinkle = motion === 'stopped'
    ? 0.55 + identity * 0.35
    : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.35 + identity * 0.9) + identity * Math.PI * 2));
  return { color: palette(hue), twinkle };
}

export function galaxyFieldAngle(elapsedSeconds: number, motion: LightingMotion): number {
  if (motion === 'stopped') return 0;
  return elapsedSeconds * 0.08;
}

/** Local keyboard color. Not a strip command and not a galaxy frame. */
export function keyboardKeySample(index: number, count: number, elapsedSeconds: number, motion: LightingMotion): Rgb {
  const u = index / Math.max(1, count);
  const t = motion === 'stopped' ? 0 : elapsedSeconds;
  return palette(0.2 + u * 0.35 + t * 0.04);
}
