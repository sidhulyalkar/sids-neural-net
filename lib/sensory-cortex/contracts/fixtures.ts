import { SENSORY_CONTRACT_VERSION } from './constants';
import type { RoomSceneFixture } from './schema';

/**
 * Historical UCSD arrangement with no measured coordinates.
 * Panel count 7 is the repeated visual observation. Pixel count, monitor model,
 * and object poses stay unknown. The current PC build is not this room's tower.
 */
export const historicalUcsdRoomFixture: RoomSceneFixture = {
  contractVersion: SENSORY_CONTRACT_VERSION,
  environmentId: 'ucsd-v1',
  units: 'meters',
  handedness: 'right',
  upAxis: 'Y',
  frontAxis: '+Z',
  geometryMeasured: false,
  origin: 'unmeasured',
  camera: {
    name: 'reference-overview',
    seed: 20261206,
    positionM: null,
    targetM: null,
  },
  led: {
    representation: 'instanced-mesh',
    pixelCount: null,
    pixelCountStatus: 'unknown',
  },
  objects: [
    { id: 'hex-panels', kind: 'hex-panels', placementStatus: 'historical-observed', count: 7, countStatus: 'historical-observed', transform: null, deviceId: 'nanoleaf-wall' },
    { id: 'perimeter-led-strip', kind: 'perimeter-led-strip', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: 'perimeter-led' },
    { id: 'landscape-display', kind: 'landscape-display', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: 'monitor-main' },
    { id: 'portrait-display', kind: 'portrait-display', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: 'monitor-portrait' },
    { id: 'compact-speakers', kind: 'compact-speakers', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: 'pebble-pair' },
    { id: 'desk', kind: 'desk', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: null },
    { id: 'pc-exterior', kind: 'pc-exterior', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: 'historical-pc' },
    { id: 'galaxy-projection', kind: 'galaxy-projection', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: 'galaxy-light' },
    { id: 'keyboard', kind: 'keyboard', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: 'keyboard' },
    { id: 'chair', kind: 'chair', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: null },
    { id: 'bed', kind: 'bed', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: null },
    { id: 'under-desk-cables', kind: 'under-desk-cables', placementStatus: 'historical-observed', count: null, countStatus: 'unknown', transform: null, deviceId: null },
  ],
};
