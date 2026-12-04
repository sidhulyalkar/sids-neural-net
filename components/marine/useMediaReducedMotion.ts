'use client';

import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';
function subscribe(notify: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}
function snapshot() {
  return typeof window === 'undefined' || !window.matchMedia || window.matchMedia(query).matches;
}
// The server and hydrating client must render the same poster-only controls.
// Unknown preferences default to reduced motion until hydration completes.
function serverSnapshot() { return true; }
export function useMediaReducedMotion() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
