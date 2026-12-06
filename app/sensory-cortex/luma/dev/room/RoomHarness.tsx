'use client';

import { Component, useMemo, useState } from 'react';
import { SCENE_OBJECT_COPY } from '@/components/sensory-cortex/luma/scene/composition';
import { LumaRoomCanvas, selectionFromObjectId, useLumaRoomStore } from '@/components/sensory-cortex/luma/scene';
import { historicalHotspotIds } from '@/components/sensory-cortex/luma/scene/selection';

type FrameStats = { averageFrameMs: number; drawCalls: number; samples: number };

function applyCaptureQuery() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const lighting = params.get('lighting');
  const motion = params.get('motion');
  const quality = params.get('quality');
  const patch: {
    lighting?: 'daylight' | 'night';
    reducedMotion?: boolean;
    paused?: boolean;
    quality?: 'auto' | 'high' | 'medium' | 'low';
  } = {};
  if (lighting === 'daylight' || lighting === 'night') patch.lighting = lighting;
  if (motion === 'reduced') patch.reducedMotion = true;
  if (motion === 'full') patch.reducedMotion = false;
  if (quality === 'auto' || quality === 'high' || quality === 'medium' || quality === 'low') patch.quality = quality;
  if (params.get('paused') === '1') patch.paused = true;
  if (!params.has('motion') && window.matchMedia('(prefers-reduced-motion: reduce)').matches) patch.reducedMotion = true;
  if (Object.keys(patch).length) useLumaRoomStore.setState(patch);
}

applyCaptureQuery();

function formatCaptureLabel(lighting: string, reducedMotion: boolean, paused: boolean): string {
  if (typeof window === 'undefined') return 'measuring viewport';
  const params = new URLSearchParams(window.location.search);
  const sha = params.get('sha') ?? 'uncommitted';
  const agent = navigator.userAgent;
  const browser = /HeadlessChrome/i.test(agent) ? 'Chromium (HeadlessChrome)' : /Chrome|Chromium/i.test(agent) ? 'Chromium' : 'browser';
  const motionLabel = reducedMotion ? 'reduced-motion' : paused ? 'paused' : 'motion';
  return `${window.innerWidth}×${window.innerHeight} · ${browser} · ${lighting} · ${motionLabel} · ${sha}`;
}

class CanvasBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    useLumaRoomStore.getState().setWebglStatus('unavailable');
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full min-h-[320px] items-center justify-center border border-white/10 bg-bg-panel p-6 text-sm leading-6 text-text-secondary">
          The 3D view is unavailable. The object list below is the same estimated room.
        </div>
      );
    }
    return this.props.children;
  }
}

export default function RoomHarness() {
  const lighting = useLumaRoomStore((state) => state.lighting);
  const reducedMotion = useLumaRoomStore((state) => state.reducedMotion);
  const paused = useLumaRoomStore((state) => state.paused);
  const quality = useLumaRoomStore((state) => state.quality);
  const selectedObjectId = useLumaRoomStore((state) => state.selectedObjectId);
  const webglStatus = useLumaRoomStore((state) => state.webglStatus);
  const [stats, setStats] = useState<FrameStats>({ averageFrameMs: 0, drawCalls: 0, samples: 0 });
  const ids = useMemo(() => historicalHotspotIds(), []);
  const selection = selectionFromObjectId(selectedObjectId);
  const label = formatCaptureLabel(lighting, reducedMotion, paused);
  const hideDevIndicator = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('sha');

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-hidden px-4 py-8 sm:px-6">
      {hideDevIndicator ? <style>{'nextjs-portal{display:none !important}'}</style> : null}
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-cyan">LU-01 · estimated reconstruction</p>
      <h1 className="mt-3 text-4xl font-light text-text-primary sm:text-5xl">Historical UCSD room</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">
        Poses are estimates from a monocular video. Room dimensions, desk height, monitor models, and the LED pixel count are unknown. The galaxy projection runs on its own clock.
      </p>
      <p data-capture-label className="mt-4 break-words font-mono text-[0.68rem] uppercase tracking-wide text-text-muted">{label}</p>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Room view">
        {(['daylight', 'night'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={lighting === mode}
            className={`rounded-full border px-3 py-1.5 text-sm capitalize focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan ${lighting === mode ? 'border-cyan/60 bg-cyan/15 text-cyan' : 'border-white/15 text-text-secondary'}`}
            onClick={() => useLumaRoomStore.getState().setLighting(mode)}
          >
            {mode}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={reducedMotion}
          className={`rounded-full border px-3 py-1.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan ${reducedMotion ? 'border-violet/60 bg-violet/15 text-violet' : 'border-white/15 text-text-secondary'}`}
          onClick={() => useLumaRoomStore.getState().setReducedMotion(!reducedMotion)}
        >
          Reduced motion
        </button>
        <button
          type="button"
          aria-pressed={paused}
          className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
          onClick={() => useLumaRoomStore.getState().setPaused(!paused)}
        >
          {paused ? 'Resume lights' : 'Pause lights'}
        </button>
      </div>
      <div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="node-shell h-[68vh] min-h-[420px] min-w-0 overflow-hidden lg:min-h-[480px]">
          <CanvasBoundary>
            <LumaRoomCanvas
              lighting={lighting}
              reducedMotion={reducedMotion}
              paused={paused}
              quality={quality}
              selectedObjectId={selectedObjectId}
              onSelect={(next) => useLumaRoomStore.getState().select(next?.objectId ?? null)}
              onFrameSample={(sample) => {
                setStats((current) => ({
                  averageFrameMs: sample.averageFrameMs,
                  drawCalls: sample.drawCalls,
                  samples: current.samples + 1,
                }));
                const record = window as Window & { __LUMA_ROOM_STATS__?: FrameStats };
                record.__LUMA_ROOM_STATS__ = {
                  averageFrameMs: sample.averageFrameMs,
                  drawCalls: sample.drawCalls,
                  samples: stats.samples + 1,
                };
              }}
              className="h-full w-full"
            />
          </CanvasBoundary>
        </div>
        <div className="min-w-0">
          <h2 className="text-lg text-text-primary">Objects</h2>
          <p className="mt-1 text-xs leading-5 text-text-muted">
            WebGL {webglStatus}. Arrow keys work on the view. These buttons are the same hotspots.
            {selection?.pcAnchor ? ` PC anchor: ${selection.pcAnchor}.` : ''}
          </p>
          {stats.samples > 0 ? (
            <p className="mt-2 font-mono text-[0.68rem] text-text-muted">
              Frame {stats.averageFrameMs.toFixed(1)} ms · draw calls {stats.drawCalls}
            </p>
          ) : null}
          <ul className="mt-3 flex flex-col gap-2">
            {ids.map((id) => {
              const copy = SCENE_OBJECT_COPY[id];
              const active = selectedObjectId === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    data-hotspot={id}
                    aria-pressed={active}
                    className={`w-full rounded-xl border px-3 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan ${active ? 'border-cyan/50 bg-cyan/10' : 'border-white/10 bg-white/[0.03]'}`}
                    onClick={() => useLumaRoomStore.getState().select(active ? null : id)}
                  >
                    <span className="block text-sm text-text-primary">{copy?.title ?? id}</span>
                    <span className="mt-1 block text-[0.68rem] uppercase tracking-wide text-cyan">Estimated · approximation</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
