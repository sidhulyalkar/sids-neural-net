import { PC_VIEWS, type PcView } from '@/components/sensory-cortex/luma/pc';

export type LumaSliceView = 'room' | 'pc';

export type LumaUrlState = {
  view: LumaSliceView;
  mode: PcView;
  part: string | null;
  select: string | null;
  lighting: 'daylight' | 'night';
};

const ROOM_SELECTS = new Set([
  'hex-panels',
  'perimeter-led-strip',
  'landscape-display',
  'portrait-display',
  'compact-speakers',
  'desk',
  'pc-exterior',
  'galaxy-projection',
  'keyboard',
  'chair',
  'bed',
  'under-desk-cables',
]);

export const DEFAULT_LUMA_URL_STATE: LumaUrlState = {
  view: 'room',
  mode: 'exterior',
  part: null,
  select: null,
  lighting: 'daylight',
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseLumaSearchParams(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
  catalogIds: readonly string[],
): LumaUrlState {
  const read = (key: string): string | undefined => {
    if (input instanceof URLSearchParams) return input.get(key) ?? undefined;
    return first(input[key]);
  };
  const view = read('view') === 'pc' ? 'pc' : 'room';
  const modeRaw = read('pcView') ?? read('mode');
  const mode: PcView = PC_VIEWS.includes(modeRaw as PcView) ? (modeRaw as PcView) : 'exterior';
  const partRaw = read('part');
  const part = partRaw && catalogIds.includes(partRaw) ? partRaw : null;
  const selectRaw = read('select');
  const select = selectRaw && ROOM_SELECTS.has(selectRaw) ? selectRaw : view === 'pc' ? 'pc-exterior' : null;
  const lighting = read('lighting') === 'night' ? 'night' : 'daylight';
  if (view === 'pc') {
    return { view, mode, part, select: 'pc-exterior', lighting };
  }
  return { view: 'room', mode: 'exterior', part: null, select, lighting };
}

export function serializeLumaSearchParams(state: LumaUrlState): string {
  const params = new URLSearchParams();
  if (state.view === 'pc') {
    params.set('view', 'pc');
    if (state.mode === 'rear') params.set('pcView', 'rear');
    else if (state.mode !== 'exterior') params.set('mode', state.mode);
    if (state.part) params.set('part', state.part);
  } else if (state.select) {
    params.set('select', state.select);
  }
  if (state.lighting === 'night') params.set('lighting', 'night');
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function parentLumaState(state: LumaUrlState): LumaUrlState {
  if (state.view === 'pc' && state.part) {
    return { ...state, part: null };
  }
  if (state.view === 'pc') {
    return { ...state, view: 'room', mode: 'exterior', part: null, select: 'pc-exterior' };
  }
  if (state.select) {
    return { ...state, select: null };
  }
  return state;
}
