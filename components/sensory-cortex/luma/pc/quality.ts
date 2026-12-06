import { renderBudgetPolicy } from '@/lib/sensory-cortex/contracts';
import type { PcLight, PcLighting, PcQualityTier, PcView } from './types';

/**
 * Caps copied from `renderBudgetPolicy`. They are limits, not measured frame times.
 * Bloom stays off: the policy allows selective bloom, and adaptive quality drops it first.
 */
export const PC_GPU_BUDGET = {
  maxDevicePixelRatio: renderBudgetPolicy.maxDevicePixelRatio,
  maxRealtimeLights: renderBudgetPolicy.maxRealtimeLights,
  maxGeometries: 16,
  maxMaterials: 32,
  maxTextures: 12,
  maxCableSamples: 48,
  bloom: 'off' as const,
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

export function devicePixelRatioCap(tier: PcQualityTier): number {
  if (tier === 'high') return PC_GPU_BUDGET.maxDevicePixelRatio;
  if (tier === 'medium') return 1.25;
  return 1;
}

/** Alpha glass on every tier. A transmissive pass redraws the scene and is not required by the budget. */
export function glassMode(tier: PcQualityTier): 'alpha' {
  const modes = { high: 'alpha', medium: 'alpha', low: 'alpha' } as const;
  return modes[tier];
}

export function lightRig(_tier: PcQualityTier, lighting: PcLighting, _view: PcView): PcLight[] {
  const night = lighting === 'night';
  const lights: PcLight[] = [
    {
      id: 'sky',
      type: 'hemisphere',
      sky: night ? '#243044' : '#f2f5f8',
      ground: night ? '#141018' : '#1a1c24',
      intensity: night ? 0.35 : 0.55,
    },
    {
      id: 'key',
      type: 'directional',
      position: [2.4, 3.6, 2.2],
      intensity: night ? 0.45 : 0.9,
      color: night ? '#c5d4ee' : '#fff8f0',
      shadow: false,
    },
  ];
  return lights;
}
