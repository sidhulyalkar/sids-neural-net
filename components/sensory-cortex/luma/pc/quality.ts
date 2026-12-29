import { renderBudgetPolicy } from '@/lib/sensory-cortex/contracts';
import type { PcLight, PcLighting, PcQualityTier, PcView } from './types';

/**
 * Caps copied from `renderBudgetPolicy`. They are limits, not measured frame times.
 * Selective bloom is the cap. Lower tiers turn it off before they touch the HTML fallback.
 */
export const PC_GPU_BUDGET = {
  maxDevicePixelRatio: renderBudgetPolicy.maxDevicePixelRatio,
  maxRealtimeLights: renderBudgetPolicy.maxRealtimeLights,
  maxGeometries: 48,
  maxMaterials: 36,
  maxTextures: 12,
  maxCableSamples: 48,
  bloom: 'selective' as const,
} as const;

export function initialPcQuality(viewportWidth: number, deviceMemoryGb?: number): PcQualityTier {
  if (viewportWidth < 720 || (deviceMemoryGb !== undefined && deviceMemoryGb <= 4)) return 'low';
  if (viewportWidth < 1100) return 'medium';
  return 'high';
}

/** Drops a tier when a frame runs long. Does not climb back up, so the picture stays stable. */
export function adaptPcQuality(current: PcQualityTier, frameMs: number): PcQualityTier {
  if (frameMs > 34) {
    if (current === 'high') return 'medium';
    if (current === 'medium') return 'low';
  }
  return current;
}

/** Drop on a long frame; climb after four consecutive frames under 18 ms. */
export function adaptPcQualityAllowingRecovery(
  current: PcQualityTier,
  frameMs: number,
  fastWindows: number,
): { tier: PcQualityTier; fastWindows: number } {
  if (frameMs > 34) {
    return { tier: adaptPcQuality(current, frameMs), fastWindows: 0 };
  }
  if (frameMs < 18 && current !== 'high') {
    const nextWindows = fastWindows + 1;
    if (nextWindows >= 4) {
      return { tier: current === 'low' ? 'medium' : 'high', fastWindows: 0 };
    }
    return { tier: current, fastWindows: nextWindows };
  }
  return { tier: current, fastWindows: 0 };
}

export function devicePixelRatioCap(tier: PcQualityTier): number {
  if (tier === 'high') return PC_GPU_BUDGET.maxDevicePixelRatio;
  if (tier === 'medium') return 1.25;
  return 1;
}

/** Low tier skips the transmission pass. High and medium keep reflective glass. */
export function glassMode(tier: PcQualityTier): 'physical' | 'alpha' {
  return tier === 'low' ? 'alpha' : 'physical';
}

export function bloomForTier(tier: PcQualityTier): 'selective' | 'off' {
  return tier === 'high' ? 'selective' : 'off';
}

export function lightRig(tier: PcQualityTier, lighting: PcLighting, view: PcView): PcLight[] {
  const night = lighting === 'night';
  const rear = view === 'rear';
  const lights: PcLight[] = [
    {
      id: 'sky',
      type: 'hemisphere',
      sky: night ? '#1a2740' : '#f7f4ee',
      ground: night ? '#120e16' : '#2a241c',
      intensity: night ? 0.26 : rear ? 0.78 : 0.34,
    },
    {
      id: 'key',
      type: 'directional',
      position: rear ? [3.4, 1.35, 0.15] : [1.8, 3.2, 2.1],
      intensity: night ? 0.48 : rear ? 1.85 : 1.12,
      color: night ? '#d5e2ff' : '#fff6ea',
      shadow: false,
    },
    {
      id: 'fill',
      type: 'directional',
      position: rear ? [2.1, 0.55, 1.7] : [-2.4, 1.4, 1.6],
      intensity: night ? 0.12 : rear ? 0.58 : 0.28,
      color: '#d7e4ff',
      shadow: false,
    },
  ];
  if (tier !== 'low') {
    lights.push({
      id: 'rim',
      type: 'directional',
      position: rear ? [2.6, 0.85, -1.5] : [0.4, 1.8, -2.6],
      intensity: night ? 0.32 : rear ? 0.48 : 0.46,
      color: '#9eb6ff',
      shadow: false,
    });
  }
  return lights.slice(0, PC_GPU_BUDGET.maxRealtimeLights);
}
