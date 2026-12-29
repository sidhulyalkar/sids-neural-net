import {
  assertContractVersion,
  historicalUcsdRoomFixture,
  RoomSceneFixtureSchema,
  type RoomSceneFixture,
} from '@/lib/sensory-cortex/contracts';
import { ESTIMATED_ANCHORS, HEX_CELLS } from './composition';
import { perimeterAnchor } from './leds';

const ESTIMATE_LABEL = 'estimated' as const;

function anchors(): Record<string, { translationM: [number, number, number]; rotationRad: [number, number, number] }> {
  return {
    ...ESTIMATED_ANCHORS,
    'perimeter-led-strip': { translationM: perimeterAnchor(), rotationRad: [0, 0, 0] },
  };
}

/**
 * Copy of the historical fixture with estimated, approximate poses.
 * Does not mutate `historicalUcsdRoomFixture`. Camera position stays null.
 * Pixel count stays null. The home light bar is not added.
 */
export function buildEstimatedHistoricalRoom(fixture: RoomSceneFixture = historicalUcsdRoomFixture): RoomSceneFixture {
  assertContractVersion(fixture.contractVersion);
  const source = RoomSceneFixtureSchema.parse(structuredClone(fixture));
  const posed = anchors();
  const objects = source.objects.map((object) => {
    const anchor = posed[object.id];
    if (!anchor) {
      throw new Error(`missing estimated anchor for ${object.id}`);
    }
    return {
      ...object,
      placementStatus: ESTIMATE_LABEL,
      transform: {
        translationM: anchor.translationM,
        rotationRad: anchor.rotationRad,
        approximation: true as const,
      },
    };
  });
  return RoomSceneFixtureSchema.parse({
    ...source,
    geometryMeasured: false,
    origin: 'unmeasured',
    camera: {
      ...source.camera,
      positionM: null,
      targetM: null,
    },
    led: {
      representation: 'instanced-mesh',
      pixelCount: null,
      pixelCountStatus: 'unknown',
    },
    objects,
  });
}

export function hexPanelCells(): typeof HEX_CELLS {
  const room = buildEstimatedHistoricalRoom();
  const panels = room.objects.find((object) => object.id === 'hex-panels');
  if (panels?.count !== HEX_CELLS.length) {
    throw new Error('hex panel silhouette does not match the historical count');
  }
  return HEX_CELLS;
}
