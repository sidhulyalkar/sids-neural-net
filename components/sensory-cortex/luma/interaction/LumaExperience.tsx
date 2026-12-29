'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { SensoryCatalog } from '@/lib/sensory-cortex/contracts';
import { evaluateDeviceCommand } from '@/lib/sensory-cortex/contracts';
import { SCENE_OBJECT_COPY } from '@/components/sensory-cortex/luma/scene/composition';
import { historicalHotspotIds, selectionFromObjectId } from '@/components/sensory-cortex/luma/scene/selection';
import type { LumaRoomSelection } from '@/components/sensory-cortex/luma/scene';
import type { PcView } from '@/components/sensory-cortex/luma/pc';
import { educationForPart } from './education';
import { visitorReferences } from './references';
import {
  parentLumaState,
  parseLumaSearchParams,
  serializeLumaSearchParams,
  type LumaUrlState,
} from './urlState';

const LumaRoomCanvas = dynamic(
  () => import('@/components/sensory-cortex/luma/scene').then((mod) => mod.LumaRoomCanvas),
  { ssr: false, loading: () => <StagePlaceholder label="Loading the estimated room…" /> },
);

const PcExhibit = dynamic(
  () => import('@/components/sensory-cortex/luma/pc').then((mod) => mod.PcExhibit),
  { ssr: false, loading: () => <StagePlaceholder label="Loading the PC exhibit…" /> },
);

type FrameSample = { averageFrameMs: number; drawCalls: number };

export function LumaExperience({
  catalog,
  initialState,
}: {
  catalog: SensoryCatalog;
  initialState: LumaUrlState;
}) {
  const catalogIds = useMemo(() => catalog.components.map((component) => component.id), [catalog]);
  const [state, setState] = useState<LumaUrlState>(initialState);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [enteringPc, setEnteringPc] = useState(false);
  const [webgl, setWebgl] = useState<'ready' | 'lost' | 'unavailable'>('ready');
  const [stats, setStats] = useState<FrameSample>({ averageFrameMs: 0, drawCalls: 0 });
  const [narrow, setNarrow] = useState(false);
  const showStats = useSyncExternalStore(subscribeSearch, readShowStats, () => process.env.NODE_ENV !== 'production');
  const [roomFocus, setRoomFocus] = useState<'overview' | 'pc'>(
    initialState.view === 'room' && initialState.select === 'pc-exterior' ? 'pc' : 'overview',
  );
  const roomPose = useRef<{ select: string | null }>({ select: initialState.select });
  const enterTimer = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const sync = () => setNarrow(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  const writeUrl = useCallback((next: LumaUrlState, historyMode: 'push' | 'replace') => {
    const href = `/sensory-cortex/luma${serializeLumaSearchParams(next)}`;
    if (historyMode === 'push') window.history.pushState(next, '', href);
    else window.history.replaceState(next, '', href);
  }, []);

  const commit = useCallback((next: LumaUrlState, historyMode: 'push' | 'replace' = 'push') => {
    setState(next);
    writeUrl(next, historyMode);
  }, [writeUrl]);

  useEffect(() => {
    const onPop = () => {
      const parsed = parseLumaSearchParams(new URLSearchParams(window.location.search), catalogIds);
      setEnteringPc(false);
      setRoomFocus(parsed.view === 'room' && parsed.select === 'pc-exterior' ? 'pc' : 'overview');
      setState(parsed);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [catalogIds]);

  const enterPc = useCallback((historyMode: 'push' | 'replace' = 'push') => {
    roomPose.current = { select: 'pc-exterior' };
    setRoomFocus('pc');
    if (reducedMotion) {
      commit({ ...state, view: 'pc', mode: 'exterior', part: null, select: 'pc-exterior' }, historyMode);
      return;
    }
    setEnteringPc(true);
    commit({ ...state, view: 'room', select: 'pc-exterior', part: null }, 'replace');
    if (enterTimer.current) window.clearTimeout(enterTimer.current);
    enterTimer.current = window.setTimeout(() => {
      setEnteringPc(false);
      commit({ ...state, view: 'pc', mode: 'exterior', part: null, select: 'pc-exterior' }, historyMode);
    }, 720);
  }, [commit, reducedMotion, state]);

  const returnToRoom = useCallback(() => {
    if (enterTimer.current) window.clearTimeout(enterTimer.current);
    setEnteringPc(false);
    setRoomFocus('overview');
    commit({
      view: 'room',
      mode: 'exterior',
      part: null,
      select: roomPose.current.select ?? 'pc-exterior',
      lighting: state.lighting,
    });
  }, [commit, state.lighting]);

  useEffect(() => () => {
    if (enterTimer.current) window.clearTimeout(enterTimer.current);
  }, []);

  useEffect(() => {
    if (!narrow || state.view !== 'pc') return;
    const exhibit = document.querySelector('[data-pc-exhibit]');
    exhibit?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [narrow, reducedMotion, state.part, state.view]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      event.preventDefault();
      if (state.view === 'pc' && state.part) {
        commit({ ...state, part: null });
        return;
      }
      if (state.view === 'pc' || enteringPc) {
        returnToRoom();
        return;
      }
      const parent = parentLumaState(state);
      if (parent !== state) commit(parent);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commit, enteringPc, returnToRoom, state]);

  const onRoomSelect = (selection: LumaRoomSelection | null) => {
    if (selection?.pcAnchor === 'historical-pc') {
      enterPc();
      return;
    }
    setRoomFocus('overview');
    commit({ ...state, view: 'room', select: selection?.objectId ?? null, part: null });
  };

  const selectedPart = catalog.components.find((component) => component.id === state.part) ?? null;
  const galaxy = catalog.devices.find((device) => device.id === 'galaxy-light');
  const lightBar = catalog.devices.find((device) => device.id === 'light-bar');
  const galaxyBlocked = galaxy
    ? evaluateDeviceCommand(catalog, { deviceId: 'galaxy-light', channel: 'simulation', kind: 'set-frame' }).accepted === false
    : false;
  const lightBarBlocked = lightBar
    ? evaluateDeviceCommand(catalog, { deviceId: 'light-bar', channel: 'simulation', kind: 'set-frame' }).accepted === false
    : false;

  const recordSample = (sample: FrameSample) => {
    setStats(sample);
    const record = window as Window & { __LUMA_SLICE_STATS__?: FrameSample & { view: string; mode: string; part: string | null } };
    record.__LUMA_SLICE_STATS__ = { ...sample, view: state.view, mode: state.mode, part: state.part };
  };

  return (
    <section
      data-luma-experience
      data-view={state.view}
      data-mode={state.mode}
      data-part={state.part ?? ''}
      data-select={state.select ?? ''}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      className="min-w-0"
    >
      {state.view === 'room' ? (
        <div className="mb-4 flex min-w-0 flex-wrap items-center gap-2">
          <button
            type="button"
            data-action="open-pc"
            onClick={() => enterPc()}
            className="rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1.5 text-sm text-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
          >
            Inspect the historical PC
          </button>
          <button
            type="button"
            aria-pressed={state.lighting === 'night'}
            onClick={() => commit({ ...state, lighting: state.lighting === 'night' ? 'daylight' : 'night' }, 'replace')}
            className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
          >
            {state.lighting === 'night' ? 'Night' : 'Daylight'}
          </button>
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
            className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
          >
            {paused ? 'Resume lights' : 'Pause lights'}
          </button>
          {showStats ? (
            <p className="font-mono text-[11px] text-text-muted" data-luma-stats>
              {stats.averageFrameMs ? `${stats.averageFrameMs.toFixed(1)} ms · ${stats.drawCalls} draws` : 'Measuring frames…'}
            </p>
          ) : null}
        </div>
      ) : null}

      {state.view === 'room' ? (
        <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="node-shell relative h-[62vh] min-h-[360px] min-w-0 scroll-mt-4 overflow-hidden sm:h-[68vh] sm:min-h-[420px] lg:min-h-[520px]">
            {webgl === 'unavailable' || webgl === 'lost' ? (
              <div className="flex h-full items-center p-6 text-sm leading-6 text-text-secondary">
                The 3D view is unavailable. The object list is the same estimated room.
              </div>
            ) : (
              <LumaRoomCanvas
                lighting={state.lighting}
                reducedMotion={reducedMotion}
                paused={paused}
                quality="auto"
                cameraFocus={enteringPc || roomFocus === 'pc' ? 'pc' : 'overview'}
                selectedObjectId={state.select}
                onSelect={onRoomSelect}
                onWebglStatus={setWebgl}
                onFrameSample={recordSample}
                className="h-full w-full"
              />
            )}
          </div>
          <RoomInventory
            selectedId={state.select}
            onSelect={(id) => onRoomSelect(selectionFromObjectId(id))}
            galaxyBlocked={galaxyBlocked}
            lightBarBlocked={lightBarBlocked}
          />
        </div>
      ) : (
        <div className="relative min-w-0">
          <div className="mb-3 flex min-w-0 flex-wrap items-center gap-2">
            {state.part ? (
              <button
                type="button"
                data-action="show-components"
                onClick={() => commit({ ...state, part: null })}
                className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
              >
                All components
              </button>
            ) : null}
          </div>
          <PcExhibit
            catalog={catalog}
            view={state.mode}
            onViewChange={(mode: PcView) => commit({ ...state, mode, part: state.part })}
            selectedCatalogId={state.part}
            onSelectCatalogId={(part) => commit({ ...state, part })}
            reducedMotion={reducedMotion}
            lighting={state.lighting}
            onLightingChange={(lighting) => commit({ ...state, lighting }, 'replace')}
            paused={paused}
            onPausedChange={setPaused}
            showStats={showStats}
            keepAwake
            sheet={narrow}
            onReturnToRoom={returnToRoom}
            detailPanel={state.part ? (
              <PartDocumentation
                partId={state.part}
                selected={selectedPart}
                onChooseAnother={() => commit({ ...state, part: null })}
              />
            ) : undefined}
          />
        </div>
      )}
    </section>
  );
}

function subscribeSearch(notify: () => void): () => void {
  window.addEventListener('popstate', notify);
  return () => window.removeEventListener('popstate', notify);
}

function readShowStats(): boolean {
  const capture = new URLSearchParams(window.location.search).get('capture') === '1';
  if (capture) return false;
  return process.env.NODE_ENV !== 'production';
}

function StagePlaceholder({ label }: { label: string }) {
  return <div className="grid h-full min-h-[320px] place-items-center text-sm text-text-muted">{label}</div>;
}

function RoomInventory({
  selectedId,
  onSelect,
  galaxyBlocked,
  lightBarBlocked,
}: {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  galaxyBlocked: boolean;
  lightBarBlocked: boolean;
}) {
  const ids = historicalHotspotIds();
  return (
    <div className="min-w-0">
      <h2 className="text-lg text-text-primary">Room objects</h2>
      <p className="mt-1 text-xs leading-5 text-text-muted">
        Estimated reconstruction. Arrow keys move the canvas selection. Escape returns to the parent.
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {ids.map((id) => {
          const copy = SCENE_OBJECT_COPY[id];
          const active = selectedId === id;
          return (
            <li key={id}>
              <button
                type="button"
                data-hotspot={id}
                aria-pressed={active}
                onClick={() => onSelect(active ? null : id)}
                className={`w-full rounded-xl border px-3 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan ${active ? 'border-cyan/50 bg-cyan/10' : 'border-white/10 bg-white/[0.03]'}`}
              >
                <span className="block text-sm text-text-primary">{copy?.title ?? id}</span>
                <span className="mt-1 block text-[0.68rem] uppercase tracking-wide text-cyan">Estimated · approximation</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs leading-5 text-text-muted">
        Galaxy light {galaxyBlocked ? 'rejects' : 'must reject'} command frames. Light bar {lightBarBlocked ? 'rejects' : 'must reject'} command frames.
        Both stay autonomous and audio-reactive on their own sensing.
      </p>
      <p className="mt-3 text-xs">
        <Link href="/sensory-cortex" className="text-cyan underline-offset-4 hover:underline">Back to Sensory Cortex</Link>
      </p>
    </div>
  );
}

function PartDocumentation({
  partId,
  selected,
  onChooseAnother,
}: {
  partId: string | null;
  selected: SensoryCatalog['components'][number] | null;
  onChooseAnother: () => void;
}) {
  if (!selected || !partId) {
    return (
      <aside data-doc-panel="empty" className="min-w-0">
        <h2 className="text-lg text-text-primary">Documentation</h2>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          Select a component to see its role, evidence status, and official family references. Exact SKUs stay unknown until a verified installation record exists.
        </p>
      </aside>
    );
  }
  const sku = selected.exactSku.value;
  const references = visitorReferences(selected.references);
  return (
    <aside data-doc-panel={selected.id} className="min-w-0">
      <button
        type="button"
        onClick={onChooseAnother}
        className="text-xs text-cyan underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
      >
        Choose another component
      </button>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-cyan">{selected.id}</p>
      <h2 className="mt-1 text-xl font-light text-text-primary">{selected.name}</h2>
      <p className="mt-2 text-sm text-text-secondary">{selected.role} · {selected.evidenceStatus.replaceAll('-', ' ')}</p>
      <p className="mt-3 text-sm leading-6 text-text-secondary">{educationForPart(selected.id, selected.role)}</p>
      {selected.notes ? <p className="mt-3 text-sm leading-6 text-text-secondary">{selected.notes}</p> : null}
      <dl className="mt-4 space-y-2 text-sm">
        <div>
          <dt className="text-text-muted">Exact SKU</dt>
          <dd className="text-text-primary">{sku ?? 'Unknown — not invented'}</dd>
        </div>
        <div>
          <dt className="text-text-muted">Installed dimensions</dt>
          <dd className="text-text-primary">Unknown</dd>
        </div>
        {selected.manufacturerFamilyEnvelopeMm ? (
          <div>
            <dt className="text-text-muted">Family envelope</dt>
            <dd className="text-text-primary">
              {selected.manufacturerFamilyEnvelopeMm.depthMm} × {selected.manufacturerFamilyEnvelopeMm.widthMm} × {selected.manufacturerFamilyEnvelopeMm.heightMm} mm, axis order unverified, does not prove installation
            </dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-text-muted">To verify</p>
      <p className="mt-1 text-sm text-text-secondary">{selected.verificationNeeded.join('; ')}</p>
      <div className="mt-4 flex flex-col gap-2">
        {references.length ? references.map((reference) => (
          <a
            key={reference.url}
            href={reference.url}
            className="break-words text-sm text-cyan underline underline-offset-4"
            rel="noreferrer"
            target="_blank"
          >
            {reference.label}
          </a>
        )) : <p className="text-sm text-text-muted">Exact model documentation pending.</p>}
      </div>
      <p className="mt-4 text-xs leading-5 text-text-muted">
        Reference pages describe the product family, not the exact installed part.
      </p>
    </aside>
  );
}
