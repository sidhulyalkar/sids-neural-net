import { renderBudgetPolicy } from '@/lib/sensory-cortex/contracts';
import type { LumaQualityTier } from './types';

export const REALTIME_LIGHT_COUNT = 2;

export const qualityTiers = {
  high: { dpr: 1.5, bloom: 'selective', shadowMap: 1024, ledSamples: 160, antialias: true, starCount: 420 },
  medium: { dpr: 1.25, bloom: 'off', shadowMap: 512, ledSamples: 110, antialias: true, starCount: 260 },
  low: { dpr: 1, bloom: 'off', shadowMap: 0, ledSamples: 72, antialias: false, starCount: 140 },
} as const;

export function clampDevicePixelRatio(dpr: number): number {
  if (!Number.isFinite(dpr)) return 1;
  return Math.min(Math.max(dpr, 1), renderBudgetPolicy.maxDevicePixelRatio);
}

export function initialQualityTier(input: { width: number; hardwareConcurrency?: number; deviceMemory?: number }): LumaQualityTier {
  if (input.width <= 360 || (input.deviceMemory !== undefined && input.deviceMemory <= 2)) return 'low';
  if (input.width < 900 || (input.hardwareConcurrency !== undefined && input.hardwareConcurrency <= 4)) return 'medium';
  return 'high';
}

/** Drop a tier when frames run long. Do not bounce back in the same session. */
export function adaptQualityTier(current: LumaQualityTier, averageFrameMs: number): LumaQualityTier {
  if (averageFrameMs > 34) {
    if (current === 'high') return 'medium';
    return 'low';
  }
  return current;
}

/**
 * Same drop rule as `adaptQualityTier`, with a climb after a sustained fast window.
 * LU-03 uses this so a recovered frame budget can restore bloom and DPR.
 */
export function adaptQualityTierAllowingRecovery(
  current: LumaQualityTier,
  averageFrameMs: number,
  fastWindows: number,
): { tier: LumaQualityTier; fastWindows: number } {
  if (averageFrameMs > 34) {
    return { tier: adaptQualityTier(current, averageFrameMs), fastWindows: 0 };
  }
  if (averageFrameMs < 18 && current !== 'high') {
    const nextWindows = fastWindows + 1;
    if (nextWindows >= 4) {
      return { tier: current === 'low' ? 'medium' : 'high', fastWindows: 0 };
    }
    return { tier: current, fastWindows: nextWindows };
  }
  return { tier: current, fastWindows: 0 };
}
