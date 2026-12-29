import { create } from 'zustand';
import type { LumaLightingMode, LumaQualityPreference } from './types';

export type LumaRoomStore = {
  lighting: LumaLightingMode;
  reducedMotion: boolean;
  paused: boolean;
  quality: LumaQualityPreference;
  selectedObjectId: string | null;
  webglStatus: 'pending' | 'ready' | 'lost' | 'unavailable';
  setLighting: (lighting: LumaLightingMode) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  setPaused: (paused: boolean) => void;
  setQuality: (quality: LumaQualityPreference) => void;
  select: (objectId: string | null) => void;
  setWebglStatus: (webglStatus: LumaRoomStore['webglStatus']) => void;
};

/**
 * Low-rate harness state. The canvas treats props as the override.
 * LU-03 can ignore this store and pass props only.
 */
export const useLumaRoomStore = create<LumaRoomStore>((set) => ({
  lighting: 'daylight',
  reducedMotion: false,
  paused: false,
  quality: 'auto',
  selectedObjectId: null,
  webglStatus: 'pending',
  setLighting: (lighting) => set({ lighting }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setPaused: (paused) => set({ paused }),
  setQuality: (quality) => set({ quality }),
  select: (selectedObjectId) => set({ selectedObjectId }),
  setWebglStatus: (webglStatus) => set({ webglStatus }),
}));
