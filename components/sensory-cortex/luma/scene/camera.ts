import { historicalUcsdRoomFixture } from '@/lib/sensory-cortex/contracts';
import { mulberry32 } from './seed';
import type { EstimatedViewPose } from './types';

/**
 * Overview framed on the desk wall. The fixture camera pose stays null.
 * A few centimeters of seed jitter keep the view deterministic without
 * pretending the historical camera was measured.
 */
export function referenceCameraFromSeed(seed: number = historicalUcsdRoomFixture.camera.seed): EstimatedViewPose {
  const random = mulberry32(seed);
  const jitterX = (random() - 0.5) * 0.06;
  const jitterY = (random() - 0.5) * 0.03;
  const jitterZ = (random() - 0.5) * 0.05;
  return {
    seed,
    approximation: true,
    label: 'estimated',
    positionM: [0.48 + jitterX, 1.58 + jitterY, 2.48 + jitterZ],
    targetM: [0.02, 1.18, -1.15],
    fovDeg: 42,
    near: 0.08,
    far: 24,
  };
}

/** Estimated close pose on the historical tower. Not a measured camera. */
export function pcFocusCameraFromSeed(seed: number = historicalUcsdRoomFixture.camera.seed): EstimatedViewPose {
  const overview = referenceCameraFromSeed(seed);
  return {
    ...overview,
    positionM: [1.42, 1.18, -0.22],
    targetM: [0.8, 0.96, -1.26],
    fovDeg: 36,
  };
}
