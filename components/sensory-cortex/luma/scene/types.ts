import type { RoomSceneFixture } from '@/lib/sensory-cortex/contracts';

/** Integration marker for LU-03. The data contract remains `sensory-cortex.v1`. */
export const LUMA_SCENE_API = 'lu-01.scene' as const;

export type LumaLightingMode = 'daylight' | 'night';

export type LumaQualityTier = 'high' | 'medium' | 'low';

export type LumaQualityPreference = 'auto' | LumaQualityTier;

export type LightingMotion = 'playing' | 'stopped';

export type CameraMode = 'snap' | 'orbit';

export type Rgb = readonly [number, number, number];

/**
 * Selection payload LU-03 can use without importing mesh internals.
 * `pcAnchor` is set only for the historical tower exterior.
 */
export type LumaRoomSelection = {
  objectId: string;
  deviceId: string | null;
  pcAnchor: 'historical-pc' | null;
  placementStatus: RoomSceneFixture['objects'][number]['placementStatus'];
  approximation: boolean | null;
};

export type LumaRoomCanvasProps = {
  /** Overrides the optional Zustand harness store when provided. */
  lighting?: LumaLightingMode;
  /**
   * When set, overrides the `prefers-reduced-motion` media query.
   * Reduced motion snaps the camera and stops animated lighting.
   */
  reducedMotion?: boolean;
  /** Freezes emissive animation without forcing the camera to snap. */
  paused?: boolean;
  quality?: LumaQualityPreference;
  /** Estimated camera: room overview, or a close pose on the historical tower. */
  cameraFocus?: 'overview' | 'pc';
  /** Controlled highlight. Omit to let the canvas track clicks itself. */
  selectedObjectId?: string | null;
  onSelect?: (selection: LumaRoomSelection | null) => void;
  onWebglStatus?: (status: 'ready' | 'lost' | 'unavailable') => void;
  onFrameSample?: (sample: { averageFrameMs: number; drawCalls: number }) => void;
  className?: string;
};

export type EstimatedViewPose = {
  seed: number;
  /** Always true. This is not the fixture's null camera pose. */
  approximation: true;
  label: 'estimated';
  positionM: readonly [number, number, number];
  targetM: readonly [number, number, number];
  fovDeg: number;
  near: number;
  far: number;
};
