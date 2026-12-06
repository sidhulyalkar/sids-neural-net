/** Shared contract version for Sensory Cortex / Luma. Readers must reject any other version. */
export const SENSORY_CONTRACT_VERSION = 'sensory-cortex.v1' as const;

/** Numeric version stored on data/sensory-cortex/seed.json. */
export const SENSORY_SEED_SCHEMA_VERSION = 1 as const;

/**
 * Devices that react on their own and must never be modeled as centrally commanded.
 * The galaxy light and the desktop light bar are autonomous audio-reactive hardware.
 */
export const AUTONOMOUS_DEVICE_IDS = ['galaxy-light', 'light-bar'] as const;

export type AutonomousDeviceId = (typeof AUTONOMOUS_DEVICE_IDS)[number];

/** Sanity bound for a desk-scale scene import. This is not a measured room size. */
export const MAX_SCENE_TRANSLATION_M = 50;

/**
 * Manufacturer family envelope for the Corsair iCUE 5000X family reference.
 * Axis order is unverified. These numbers are not an installed measurement.
 */
export const CASE_FAMILY_ENVELOPE_MM = {
  depthMm: 520,
  widthMm: 245,
  heightMm: 520,
} as const;

/** Keys that must never appear on a public catalog, fixture, or export. */
export const FORBIDDEN_PUBLIC_KEYS = [
  'serial',
  'serialnumber',
  'mac',
  'macaddress',
  'ssid',
  'password',
  'credential',
  'credentials',
  'ipaddress',
  'rawaudio',
  'raweeg',
  'rawbiosignal',
  'gpio',
  'gpiopin',
  'privatepath',
  'sourcevideopath',
  'sourcefilepath',
] as const;

/** Private source filename recorded only in the narrative spec. Public data must not repeat it. */
export const PRIVATE_SOURCE_MEDIA_TOKEN = 'A2F59E80-7129-4CAC-853D-FD3754A1EA74';
