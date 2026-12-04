'use client';

import { useSyncExternalStore } from 'react';

const query = '(prefers-reduced-motion: reduce)';

function subscribe(notify: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}

function snapshot() {
  return typeof window.matchMedia !== 'function' || window.matchMedia(query).matches;
}

// The server and the first hydration render both start poster-only.
// Browser preferences take effect after hydration, before autoplay is eligible.
function serverSnapshot() {
  return true;
}

export function useMediaReducedMotion() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
