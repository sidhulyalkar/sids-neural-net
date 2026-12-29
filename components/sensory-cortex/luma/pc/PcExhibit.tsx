'use client';

import dynamic from 'next/dynamic';
import { useCallback, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import type { SensoryCatalog } from '@/lib/sensory-cortex/contracts';
import { buildPcAssembly } from './assembly';
import type { PcExhibitProps, PcFrameStats, PcLighting, PcView } from './types';
import { PC_VIEWS } from './types';

const PcStage = dynamic(() => import('./PcStage').then((mod) => mod.PcStage), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-sm text-text-muted">Preparing the exhibit…</div>,
});

const VIEW_LABEL: Record<PcView, string> = {
  exterior: 'Exterior',
  cutaway: 'Cutaway',
  exploded: 'Exploded',
  rear: 'Back / cable management',
};

export function PcExhibit({
  catalog,
  view: viewProp,
  onViewChange,
  initialView = 'exterior',
  selectedCatalogId,
  onSelectCatalogId,
  onHoverCatalogId,
  initialSelectedCatalogId = null,
  reducedMotion: reducedProp,
  rgbSimulation: rgbProp,
  onRgbSimulationChange,
  lighting: lightingProp,
  onLightingChange,
  quality,
  keepAwake = false,
  className,
  detailPanel,
  sheet = false,
  onReturnToRoom,
  paused = false,
  onPausedChange,
  showStats = false,
}: PcExhibitProps) {
  const assembly = useMemo(() => buildPcAssembly(catalog), [catalog]);
  const systemReduced = usePrefersReducedMotion();
  const reducedMotion = reducedProp ?? systemReduced;
  const [viewState, setViewState] = useState<PcView>(initialView);
  const [selectedState, setSelectedState] = useState<string | null>(initialSelectedCatalogId);
  const [hovered, setHovered] = useState<string | null>(null);
  const [rgbState, setRgbState] = useState(true);
  const [lightingState, setLightingState] = useState<PcLighting>('daylight');
  const [contextLost, setContextLost] = useState(false);
  const [canvasEpoch, setCanvasEpoch] = useState(0);
  const statsRef = useRef<HTMLParagraphElement>(null);

  const view = viewProp ?? viewState;
  const selected = selectedCatalogId !== undefined ? selectedCatalogId : selectedState;
  const rgbSimulation = (rgbProp ?? rgbState) && !reducedMotion;
  const lighting = lightingProp ?? lightingState;

  const select = useCallback((catalogId: string | null) => {
    if (selectedCatalogId === undefined) setSelectedState(catalogId);
    onSelectCatalogId?.(catalogId);
  }, [onSelectCatalogId, selectedCatalogId]);

  const hover = useCallback((catalogId: string | null) => {
    setHovered(catalogId);
    onHoverCatalogId?.(catalogId);
  }, [onHoverCatalogId]);

  const setView = useCallback((next: PcView) => {
    if (viewProp === undefined) setViewState(next);
    onViewChange?.(next);
  }, [onViewChange, viewProp]);

  const onStats = useCallback((stats: PcFrameStats) => {
    const node = statsRef.current;
    if (!node) return;
    node.dataset.frameMs = stats.frameMs.toFixed(2);
    node.dataset.drawCalls = String(stats.drawCalls);
    node.dataset.triangles = String(stats.triangles);
    node.dataset.quality = stats.quality;
    node.textContent = showStats
      ? `${stats.frameMs.toFixed(1)} ms · ${stats.drawCalls} draws · ${stats.triangles.toLocaleString()} tris · ${stats.quality}`
      : '';
  }, [showStats]);

  const onContextLost = useCallback(() => setContextLost(true), []);

  const onListKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      select(null);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const ids = assembly.catalogIds;
    const index = selected ? ids.indexOf(selected) : -1;
    const nextIndex = event.key === 'ArrowDown'
      ? Math.min(ids.length - 1, index + 1)
      : Math.max(0, index < 0 ? 0 : index - 1);
    const next = ids[nextIndex];
    if (!next) return;
    select(next);
    document.getElementById(`pc-part-${next}`)?.focus();
  };

  return (
    <section
      data-pc-exhibit
      data-view={view}
      data-selected-catalog-id={selected ?? ''}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      data-lighting={lighting}
      data-sheet={sheet ? 'true' : 'false'}
      className={`flex min-w-0 flex-col gap-4 ${sheet ? 'px-0' : 'px-5 sm:px-8'} ${className ?? ''}`}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2" data-pc-header>
          {onReturnToRoom ? (
            <button
              type="button"
              data-action="return-room"
              onClick={onReturnToRoom}
              className="rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1.5 text-sm text-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
            >
              Back to room
            </button>
          ) : null}
          <div role="tablist" aria-label="Exhibit view" className="flex rounded-full border border-white/10 bg-white/[0.03] p-1">
            {PC_VIEWS.map((item) => {
              const active = view === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  id={`pc-view-${item}`}
                  aria-selected={active}
                  aria-controls="pc-stage"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setView(item)}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                    event.preventDefault();
                    const index = PC_VIEWS.indexOf(item);
                    const next = PC_VIEWS[(index + (event.key === 'ArrowRight' ? 1 : PC_VIEWS.length - 1)) % PC_VIEWS.length];
                    setView(next);
                    document.getElementById(`pc-view-${next}`)?.focus();
                  }}
                  className={`rounded-full px-3 py-1.5 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan ${active ? 'bg-cyan text-bg-deep' : 'text-text-secondary hover:text-text-primary'}`}
                >
                  {VIEW_LABEL[item]}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-pressed={rgbProp ?? rgbState}
            disabled={reducedMotion}
            onClick={() => {
              const next = !(rgbProp ?? rgbState);
              if (rgbProp === undefined) setRgbState(next);
              onRgbSimulationChange?.(next);
            }}
            className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan disabled:opacity-50"
          >
            {reducedMotion ? 'RGB paused' : (rgbProp ?? rgbState) ? 'RGB on' : 'RGB off'}
          </button>
          <button
            type="button"
            aria-pressed={lighting === 'night'}
            onClick={() => {
              const next: PcLighting = lighting === 'night' ? 'daylight' : 'night';
              if (lightingProp === undefined) setLightingState(next);
              onLightingChange?.(next);
            }}
            className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
          >
            {lighting === 'night' ? 'Night' : 'Daylight'}
          </button>
          {onPausedChange ? (
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => onPausedChange(!paused)}
              className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-text-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
            >
              {paused ? 'Resume lights' : 'Pause lights'}
            </button>
          ) : null}
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cyan">PC-01 · modular exhibit</p>
          <h2 className="mt-1 text-2xl font-light text-text-primary sm:text-3xl">The computer as an instrument</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            A Corsair 5000X-family envelope, used as presentation scale. Exact SKUs and installed dimensions stay unknown.
          </p>
          {view === 'rear' ? (
            <p className="mt-2 text-sm text-cyan" data-rear-note>Illustrative routing, pending owner photos</p>
          ) : null}
        </div>
      </div>

      <div className={`relative grid min-w-0 gap-4 ${sheet && detailPanel ? '' : sheet ? '' : 'lg:grid-cols-[minmax(0,1fr)_18rem]'}`}>
        <div id="pc-stage" className={`relative min-w-0 scroll-mt-28 overflow-hidden rounded-3xl border border-white/10 bg-[#080c16] ${sheet ? 'h-[64vh] min-h-[340px]' : 'min-h-[420px] sm:min-h-[560px] lg:min-h-[680px]'}`}>
          {contextLost ? (
            <div className="absolute inset-0 z-10 flex flex-col items-start justify-end gap-3 bg-[#080c16]/80 p-5">
              <p className="max-w-md text-sm leading-6 text-text-secondary">WebGL context lost. The component list is still available.</p>
              <button
                type="button"
                onClick={() => {
                  setContextLost(false);
                  setCanvasEpoch((value) => value + 1);
                }}
                className="rounded-full bg-cyan px-4 py-2 text-sm font-medium text-bg-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
              >
                Retry canvas
              </button>
            </div>
          ) : null}
          <PcStage
            key={canvasEpoch}
            assembly={assembly}
            view={view}
            selectedCatalogId={selected}
            hoveredCatalogId={hovered}
            reducedMotion={reducedMotion}
            rgbSimulation={rgbSimulation}
            lighting={lighting}
            quality={quality}
            keepAwake={keepAwake}
            onSelectCatalogId={select}
            onHoverCatalogId={hover}
            onStats={onStats}
            onContextLost={onContextLost}
          />
          <p
            ref={statsRef}
            data-pc-stats
            hidden={!showStats}
            className="pointer-events-none absolute bottom-3 left-3 font-mono text-[11px] text-text-muted"
          />
        </div>

        <div className={sheet && detailPanel
          ? 'pointer-events-none absolute inset-x-0 bottom-0 z-10 flex max-h-[46%] flex-col justify-end p-2'
          : 'min-w-0'}
        >
          <div className={`node-shell flex min-w-0 flex-col rounded-3xl ${sheet && detailPanel ? 'pointer-events-auto max-h-full overflow-hidden bg-[#0b1220]/95' : 'p-3'}`}>
            {sheet && detailPanel ? (
              <div className="flex shrink-0 justify-center pt-2" aria-hidden="true">
                <span data-sheet-handle className="h-1.5 w-12 rounded-full bg-white/40" />
              </div>
            ) : null}
            <div className={sheet && detailPanel ? 'min-h-0 overflow-y-auto p-3 pt-2' : undefined}>
            {detailPanel ?? (
              <>
                <div className="flex items-center justify-between px-2 pb-2">
                  <h3 className="text-sm font-medium text-text-primary">Components</h3>
                  <button
                    type="button"
                    onClick={() => select(null)}
                    className="text-xs text-text-muted underline-offset-4 hover:text-cyan hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan"
                  >
                    Clear
                  </button>
                </div>
                <div
                  role="listbox"
                  aria-label="PC components"
                  aria-activedescendant={selected ? `pc-part-${selected}` : undefined}
                  tabIndex={0}
                  onKeyDown={onListKey}
                  className={`overflow-auto pr-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan ${sheet ? 'max-h-36' : 'max-h-64 lg:max-h-[420px]'}`}
                >
                  {catalog.components.map((component) => {
                    const active = component.id === selected;
                    const placeholder = assembly.nodes.some((entry) => entry.catalogId === component.id && entry.placeholder);
                    return (
                      <button
                        key={component.id}
                        id={`pc-part-${component.id}`}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => select(component.id)}
                        className={`mb-1 flex w-full items-start justify-between gap-3 rounded-2xl px-3 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan ${active ? 'bg-cyan/15 text-text-primary' : 'text-text-secondary hover:bg-white/[0.04]'}`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm">{component.name}</span>
                          <span className="block text-[11px] uppercase tracking-wide text-text-muted">{component.role}{placeholder ? ' · placeholder' : ''}</span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-cyan">{component.id}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 border-t border-white/10 px-2 pt-3 text-xs leading-5 text-text-muted">
                  Select a part in the list or in the model. Arrow keys move through the list. Escape clears.
                </p>
              </>
            )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia('(prefers-reduced-motion: reduce)');
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
}

export type { SensoryCatalog };
