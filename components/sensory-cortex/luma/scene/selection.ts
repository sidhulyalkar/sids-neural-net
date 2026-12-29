import { buildEstimatedHistoricalRoom } from './layout';
import type { LumaRoomSelection } from './types';

const room = buildEstimatedHistoricalRoom();

export function historicalHotspotIds(): string[] {
  return room.objects.map((object) => object.id);
}

export function selectionFromObjectId(objectId: string | null): LumaRoomSelection | null {
  if (!objectId) return null;
  const object = room.objects.find((item) => item.id === objectId);
  if (!object) return null;
  return {
    objectId: object.id,
    deviceId: object.deviceId,
    pcAnchor: object.deviceId === 'historical-pc' ? 'historical-pc' : null,
    placementStatus: object.placementStatus,
    approximation: object.transform?.approximation ?? null,
  };
}
