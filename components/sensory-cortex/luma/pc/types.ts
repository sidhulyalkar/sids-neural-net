import type { SensoryCatalog } from '@/lib/sensory-cortex/contracts';

/** Right-handed, Y-up, meters. +Z is the case front, toward the viewer at the neutral front. */
export type Vec3 = [number, number, number];

export type PcView = 'exterior' | 'cutaway' | 'exploded' | 'rear';

export type PcLighting = 'daylight' | 'night';

export type PcQualityTier = 'high' | 'medium' | 'low';

export type PcMeshKind = 'box' | 'box-instances' | 'fan-ring' | 'fan-blades' | 'sphere' | 'disc' | 'cable';

/**
 * Where a presentation size came from.
 * None of these are installed measurements. `installedDimensionsMm` stays null.
 */
export type ScaleSource =
  | 'manufacturer-family-envelope'
  | 'illustrative-form-factor'
  | 'illustrative-placeholder'
  | 'schematic'
  | 'original-placeholder';

export type MeshProvenance = 'original-procedural' | 'catalog-family' | 'neutral-placeholder';

export const PC_VIEWS: readonly PcView[] = ['exterior', 'cutaway', 'exploded', 'rear'];

export const PC_MATERIAL_IDS = [
  'shell',
  'shell-edge',
  'front',
  'gasket',
  'glass',
  'mesh',
  'foot',
  'tray',
  'shroud',
  'pcb',
  'ihs',
  'cooler',
  'memory',
  'gpu-shroud',
  'gpu-accent',
  'wifi',
  'cable',
  'fan-ring-cyan',
  'fan-ring-violet',
  'fan-ring-rose',
  'fan-blade',
  'placeholder',
  'schematic',
  'keepsake',
  'keepsake-plinth',
  'plinth',
  'outline',
] as const;

export type PcMaterialId = (typeof PC_MATERIAL_IDS)[number];

export type PcNode = {
  meshId: string;
  catalogId: string;
  label: string;
  /** Short 3D callout. Null hides the sprite. */
  callout: string | null;
  kind: PcMeshKind;
  materialId: PcMaterialId;
  /** Center of a box, or the group origin for instances and cables. */
  positionM: Vec3;
  rotationRad: Vec3;
  /**
   * Axis-aligned size in meters.
   * Boxes use this as the mesh scale of a unit cube.
   * Rings, blades, spheres, and discs use it as a bounds box; the geometry is authored to match.
   */
  sizeM: Vec3;
  /**
   * Added only while the exploded view is showing.
   * Presentation-only. Never copied onto `localTransform`.
   */
  explodedOffsetM: Vec3;
  placeholder: boolean;
  schematic: boolean;
  scaleSource: ScaleSource;
  provenance: MeshProvenance;
  hideInCutaway: boolean;
  /** Hidden in the rear cable-management view, which removes the right side panel. */
  hideInRear: boolean;
  /** Shown only in the rear cable-management view. */
  rearOnly: boolean;
  /** Short hover label for an illustrative rear bundle. */
  hoverLabel: string | null;
  /** False for glass and other details that must not steal a pick from the part behind them. */
  hitTarget: boolean;
  /** Absolute case-space centers for `box-instances`. */
  instancePositionsM?: Vec3[];
  /** Absolute case-space centerline for `cable`. The group origin is `positionM`. */
  cableSamplesM?: Vec3[];
  cableWidthM?: number;
  cableThicknessM?: number;
  /** Parallel lit strands in a Strimer ribbon, or sleeved strands in a rear bundle. */
  strandCount?: number;
  /** Flat addressable ribbon. Rear bundles stay round sleeved tubes. */
  ribbon?: boolean;
  /** Sleeve color for a rear cable-management bundle. */
  sleeveColor?: string;
  spin?: number;
};

export type PcCaseFrame = {
  widthM: number;
  heightM: number;
  depthM: number;
  bottomFaceYM: 0;
  centerXM: 0;
  centerZM: 0;
  /** Exhibit convention only: width→X, height→Y, depth→Z. The catalog axis order stays unverified. */
  presentationAxes: 'width-x-height-y-depth-z';
  axisOrder: 'unverified';
  provesInstallation: false;
  scaleSource: 'manufacturer-family-envelope';
  copiedToInstalledDimensions: false;
  note: string;
};

export type PcAssembly = {
  contractVersion: 'sensory-cortex.v1';
  exhibitRootId: string;
  origin: 'bottom-face-center';
  units: 'meters';
  handedness: 'right';
  upAxis: 'Y';
  frontAxis: '+Z';
  caseFrame: PcCaseFrame | null;
  nodes: PcNode[];
  catalogIds: string[];
  notesByCatalogId: Record<string, string>;
  presentationHostNote: string;
};

export type PcSelection = {
  catalogId: string;
  meshId: string;
};

export type PcFrameStats = {
  frameMs: number;
  drawCalls: number;
  triangles: number;
  quality: PcQualityTier;
};

export type PcExhibitProps = {
  catalog: SensoryCatalog;
  /** Controlled view. Omit to let the exhibit keep its own view state. */
  view?: PcView;
  onViewChange?: (view: PcView) => void;
  initialView?: PcView;
  /** Controlled selection. Pass null for an empty selection. Omit for uncontrolled state. */
  selectedCatalogId?: string | null;
  onSelectCatalogId?: (catalogId: string | null) => void;
  onHoverCatalogId?: (catalogId: string | null) => void;
  initialSelectedCatalogId?: string | null;
  /** Overrides the prefers-reduced-motion query when set. */
  reducedMotion?: boolean;
  /** Fan spin and cable color cycle. Forced off while reduced motion is active. */
  rgbSimulation?: boolean;
  onRgbSimulationChange?: (enabled: boolean) => void;
  lighting?: PcLighting;
  onLightingChange?: (lighting: PcLighting) => void;
  quality?: PcQualityTier;
  /** Keep rendering when the document is hidden. The dev harness uses this for headless capture. */
  keepAwake?: boolean;
  className?: string;
  /** Replaces the component list. The public Luma page uses this for the documentation panel. */
  detailPanel?: import('react').ReactNode;
  /** Pins the list or documentation over the canvas on a narrow viewport. */
  sheet?: boolean;
  /** Public Luma page uses this for the Back to room control beside the exhibit. */
  onReturnToRoom?: () => void;
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** Frame-time readout. Public visitors leave this off. */
  showStats?: boolean;
};

export type PcLight =
  | { id: string; type: 'hemisphere'; sky: string; ground: string; intensity: number }
  | { id: string; type: 'directional'; position: Vec3; intensity: number; color: string; shadow: boolean }
  | { id: string; type: 'point'; position: Vec3; intensity: number; color: string; distance: number };

export type PcCameraPose = {
  position: Vec3;
  target: Vec3;
  fov: number;
};
