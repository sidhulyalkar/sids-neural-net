import { historicalUcsdRoomFixture } from '@/lib/sensory-cortex/contracts';
import { ESTIMATED_ANCHORS } from './composition';
import { mulberry32 } from './seed';
import type { EstimatedViewPose } from './types';

type Vec3 = [number, number, number];

/**
 * Overview framed on the desk wall. The fixture camera pose stays null.
 * A few centimeters of seed jitter keep the view deterministic without
 * pretending the historical camera was measured.
 * Landscape keeps the established overview. Narrow canvases pull back so the
 * desk, monitors, and tower stay in frame.
 */
export function referenceCameraFromSeed(
  seed: number = historicalUcsdRoomFixture.camera.seed,
  aspect = 1.55,
): EstimatedViewPose {
  const random = mulberry32(seed);
  const jitterX = (random() - 0.5) * 0.06;
  const jitterY = (random() - 0.5) * 0.03;
  const jitterZ = (random() - 0.5) * 0.05;
  const landscape: EstimatedViewPose = {
    seed,
    approximation: true,
    label: 'estimated',
    positionM: [0.48 + jitterX, 1.58 + jitterY, 2.48 + jitterZ],
    targetM: [0.02, 1.18, -1.15],
    fovDeg: 42,
    near: 0.08,
    far: 24,
  };
  if (aspect >= 1.05) return landscape;
  return fitRoomPose(landscape, aspect, {
    target: [0.16, 1.02, -1.18],
    size: [2.15, 1.15, 0.95],
    direction: [0.18, 0.28, 1],
    fovDeg: 46,
    margin: 1.18,
  });
}

/** Estimated close pose on the historical tower. Not a measured camera. */
export function pcFocusCameraFromSeed(
  seed: number = historicalUcsdRoomFixture.camera.seed,
  aspect = 1.55,
): EstimatedViewPose {
  const overview = referenceCameraFromSeed(seed, aspect);
  const tower = ESTIMATED_ANCHORS['pc-exterior'].translationM;
  const landscape: EstimatedViewPose = {
    ...overview,
    positionM: [1.62, 1.32, 0.42],
    targetM: [0.62, 1.02, -1.18],
    fovDeg: 40,
  };
  if (aspect >= 1.05) return landscape;
  const framed = fitRoomPose(overview, aspect, {
    target: [tower[0] - 0.04, tower[1] + 0.06, tower[2]],
    size: [0.46, 0.66, 0.62],
    direction: [0.12, 0.16, 1],
    fovDeg: 48,
    margin: 1.72,
  });
  return {
    ...framed,
    positionM: [
      Math.min(1.48, framed.positionM[0]),
      Math.min(2.15, framed.positionM[1]),
      Math.min(2.05, framed.positionM[2]),
    ],
  };
}

function fitRoomPose(
  base: EstimatedViewPose,
  aspect: number,
  frame: { target: Vec3; size: Vec3; direction: Vec3; fovDeg: number; margin: number },
): EstimatedViewPose {
  const distance = fitDistance(frame.size, frame.direction, frame.fovDeg, aspect, frame.margin);
  const unit = normalize(frame.direction);
  return {
    ...base,
    positionM: [
      frame.target[0] + unit[0] * distance,
      frame.target[1] + unit[1] * distance,
      frame.target[2] + unit[2] * distance,
    ],
    targetM: frame.target,
    fovDeg: frame.fovDeg,
  };
}

function fitDistance(size: Vec3, direction: Vec3, fovDeg: number, aspect: number, margin: number): number {
  const forward = normalize([-direction[0], -direction[1], -direction[2]]);
  let worldUp: Vec3 = [0, 1, 0];
  let right = cross(forward, worldUp);
  if (Math.hypot(right[0], right[1], right[2]) < 1e-4) {
    worldUp = [0, 0, 1];
    right = cross(forward, worldUp);
  }
  right = normalize(right);
  const camUp = normalize(cross(right, forward));
  let halfW = 0.001;
  let halfH = 0.001;
  for (const sx of [-0.5, 0.5]) {
    for (const sy of [-0.5, 0.5]) {
      for (const sz of [-0.5, 0.5]) {
        const point: Vec3 = [sx * size[0], sy * size[1], sz * size[2]];
        halfW = Math.max(halfW, Math.abs(dot(point, right)));
        halfH = Math.max(halfH, Math.abs(dot(point, camUp)));
      }
    }
  }
  const vertical = (fovDeg * Math.PI) / 180;
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * Math.max(0.4, aspect));
  const distance = Math.max(halfH / Math.tan(vertical / 2), halfW / Math.tan(horizontal / 2)) * margin;
  return Math.max(distance, 0.7);
}

function normalize(value: Vec3): Vec3 {
  const length = Math.hypot(value[0], value[1], value[2]) || 1;
  return [value[0] / length, value[1] / length, value[2] / length];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
