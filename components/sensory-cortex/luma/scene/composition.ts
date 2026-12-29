/**
 * Composition scale for the historical UCSD arrangement.
 * Every length here is an unmeasured silhouette chosen so the relative
 * layout from the historical description stays readable. None of these
 * values are room dimensions, desk height, monitor sizes, or pixel counts.
 * The serialized fixture keeps unknown measurements null.
 */
export const COMPOSITION = {
  backWallZ: -1.58,
  leftWallX: -1.72,
  rightWallX: 1.72,
  ceilingY: 2.48,
  deskTopY: 0.74,
  deskCenterX: 0.08,
  deskCenterZ: -1.16,
  deskWidth: 1.76,
  deskDepth: 0.72,
  deskThickness: 0.04,
} as const;

/**
 * Flat-top axial size, meters, composition only.
 * The seven cells are a Y: stem down the middle, arms up to either side.
 */
export const HEX_AXIAL_SIZE = 0.084;
export const HEX_FACE_RADIUS = 0.072;
export const HEX_THICKNESS = 0.014;

export const HEX_CELLS = [
  { q: 0, r: 0, plastic: '#efe8dc', glow: '#f3d7b0' },
  { q: 0, r: -1, plastic: '#e4b4c0', glow: '#ff7aa2' },
  { q: 0, r: -2, plastic: '#d48998', glow: '#e36b8c' },
  { q: -1, r: 1, plastic: '#8fcfc9', glow: '#66e3ff' },
  { q: -2, r: 2, plastic: '#5aa9a6', glow: '#3ec6d4' },
  { q: 1, r: 0, plastic: '#c2b4e2', glow: '#a78bfa' },
  { q: 2, r: 0, plastic: '#8d7ac2', glow: '#8b6cf0' },
] as const;

/**
 * Estimated strip path, composition only. Pixel count stays unknown.
 * The run sits on the wall/ceiling edge: just below the ceiling plane and
 * just in front of the back and right wall inner faces.
 */
export const STRIP = {
  y: 2.455,
  backZ: -1.568,
  x0: -1.66,
  x1: 1.705,
  z1: 0.55,
  spacing: 0.034,
} as const;

/** Fan glow colors. A restrained stack, not a full-spectrum cycle. */
export const FAN_GLOWS = ['#66e3ff', '#a78bfa', '#ff7aa2'] as const;

export function hexAxialToLocal(q: number, r: number, size = HEX_AXIAL_SIZE): readonly [number, number] {
  const x = size * 1.5 * q;
  const y = size * Math.sqrt(3) * (r + q / 2);
  return [x, y];
}

/**
 * Object anchors in meters. Placement is estimated and approximate.
 * Origins are documented in API.md. Rotations are Euler XYZ radians.
 */
export const ESTIMATED_ANCHORS: Record<string, { translationM: [number, number, number]; rotationRad: [number, number, number] }> = {
  'hex-panels': { translationM: [-0.05, 1.62, -1.55], rotationRad: [0, 0, 0] },
  'landscape-display': { translationM: [0.1, 1.02, -1.4], rotationRad: [-0.06, 0, 0] },
  'portrait-display': { translationM: [-0.46, 1.1, -1.4], rotationRad: [-0.06, 0, 0] },
  'compact-speakers': { translationM: [-0.09, 0.8, -1.36], rotationRad: [0, 0, 0] },
  desk: { translationM: [COMPOSITION.deskCenterX, COMPOSITION.deskTopY, COMPOSITION.deskCenterZ], rotationRad: [0, 0, 0] },
  'pc-exterior': { translationM: [0.8, 0.965, -1.26], rotationRad: [0, -0.58, 0] },
  'galaxy-projection': { translationM: [-0.72, 0.04, -0.48], rotationRad: [0, 0.4, 0] },
  keyboard: { translationM: [0.02, 0.754, -0.92], rotationRad: [0, 0, 0] },
  chair: { translationM: [0.62, 0, 0.15], rotationRad: [0, Math.PI * 0.85, 0] },
  bed: { translationM: [-1.22, 0, 0.42], rotationRad: [0, 0.18, 0] },
  'under-desk-cables': { translationM: [0.08, 0.16, -1.02], rotationRad: [0, 0, 0] },
};

export const SCENE_OBJECT_COPY: Record<string, { title: string; detail: string }> = {
  'hex-panels': {
    title: 'Hexagonal panels',
    detail: 'Seven panels in a Y. The count is the historical observation. Positions are estimated.',
  },
  'perimeter-led-strip': {
    title: 'Perimeter strip',
    detail: 'Overhead run across the back wall and the right corner. Pixel count is unknown. The bulbs are path samples, not a claimed pixel map.',
  },
  'landscape-display': {
    title: 'Landscape display',
    detail: 'Main screen. Unbranded. Model and resolution are unknown.',
  },
  'portrait-display': {
    title: 'Portrait display',
    detail: 'Left screen. Unbranded. Model and resolution are unknown.',
  },
  'compact-speakers': {
    title: 'Compact speakers',
    detail: 'White pair flanking the displays. Exact model is unresolved.',
  },
  desk: {
    title: 'Desk',
    detail: 'Dark mat on top. Width and height are unmeasured silhouettes.',
  },
  'pc-exterior': {
    title: 'Historical PC',
    detail: 'Exterior only, anchor historical-pc. Three front fans are the historical observation. Internals are not in this scene.',
  },
  'galaxy-projection': {
    title: 'Galaxy projection',
    detail: 'Autonomous device. The stars advance on their own clock and accept no command frame.',
  },
  keyboard: {
    title: 'Keyboard',
    detail: 'Colored keys. The specific model is not identified here.',
  },
  chair: {
    title: 'Chair',
    detail: 'Light chair in the foreground. Pose is estimated.',
  },
  bed: {
    title: 'Bed',
    detail: 'Light bedding in the foreground. Pose is estimated.',
  },
  'under-desk-cables': {
    title: 'Under-desk cables',
    detail: 'A few dark runs. Not a wiring diagram.',
  },
};
