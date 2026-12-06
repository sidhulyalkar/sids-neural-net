import type { Vec3 } from './types';

/** Scripted view changes. Reduced motion snaps; it does not travel. */
export const VIEW_TRANSITION_MS = 720;

export function viewBlend(elapsedMs: number, reducedMotion: boolean): number {
  if (reducedMotion || elapsedMs >= VIEW_TRANSITION_MS) return 1;
  if (elapsedMs <= 0) return 0;
  const t = elapsedMs / VIEW_TRANSITION_MS;
  return t * t * (3 - 2 * t);
}

export function mixVec3(from: Vec3, to: Vec3, t: number): Vec3 {
  const clamped = t <= 0 ? 0 : t >= 1 ? 1 : t;
  return [
    from[0] + (to[0] - from[0]) * clamped,
    from[1] + (to[1] - from[1]) * clamped,
    from[2] + (to[2] - from[2]) * clamped,
  ];
}
