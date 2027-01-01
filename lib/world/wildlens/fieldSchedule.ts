import { FIELD_ANIMALS, FIELD_SITES, type FieldSite } from './fieldRoster';
import type { Point } from '../model';

export const FIELD_WINDOW = 30;
export const FIELD_REST = 5;
export const fieldSites = Object.keys(FIELD_SITES) as FieldSite[];

// One deck per site. Mixed decks with two or more common residents give them two turns.
// Shuffle once, independent of frame rate, then rotate the second pass to
// avoid adjacent repeats. The opening visit is stable for route qualification.
export function fieldDeck(site: FieldSite, seed: number) {
  const all = FIELD_ANIMALS.filter((a) => a.site === site);
  const first = all[0];
  let state = seed >>> 0;
  for (const c of site) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  for (let i = all.length - 1; i > 1; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = 1 + (state % i);
    [all[i], all[j]] = [all[j], all[i]];
  }
  const common = all.filter((a) => a.rarity === 1);
  if (common.length < 2 || common.length === all.length) return all;
  if (common[0] === all.at(-1) || common.at(-1) === first) common.reverse();
  return all.concat(common);
}

export function fieldDistance(site: FieldSite, player: Point) {
  const [, x, z] = FIELD_SITES[site];
  return Math.hypot(player.x - x, player.z - z);
}

export function closestFieldSite(player: Point, diving: boolean) {
  let closest: FieldSite | null = null,
    best = Infinity;
  for (const site of fieldSites) {
    const marine = site === 'reef' || site === 'tide' || site === 'channel' || site === 'canyon';
    if (marine !== diving) continue;
    const d = fieldDistance(site, player);
    if (d < best && d < (site === 'channel' ? 24 : marine ? 11 : 9)) {
      closest = site;
      best = d;
    }
  }
  return closest;
}
