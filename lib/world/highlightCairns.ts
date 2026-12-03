import { SEA_SURFACE, seaFloorHeight, waterZone, type Point } from './model';

export type HighlightSport = 'snorkel' | 'ski' | 'mountain-bike';
export type HighlightClip = { id:string; title:string; src:string; poster:string; description:string };
/** Explicitly curated assets only. Whale-watching footage is not a snorkeling reel. */
export const SPORT_HIGHLIGHTS: Record<HighlightSport, readonly HighlightClip[]> = {
  snorkel: [], ski: [], 'mountain-bike': [],
};
export const REGION_HIGHLIGHT_SPORT: Readonly<Record<string,HighlightSport>> = {
  mountain:'ski', desert:'mountain-bike', coast:'snorkel', lagoon:'snorkel', canyon:'snorkel',
};
export const HIGHLIGHT_LABELS: Record<HighlightSport,string> = {
  snorkel:'Snorkeling',ski:'Skiing','mountain-bike':'Mountain biking',
};
export const CORAL_CAIRNS = [
  {id:'coral-cairn-kelp',title:'Kelp garden films',point:{x:-55,z:12},zone:'kelp'},
  {id:'coral-cairn-lagoon',title:'Coral lagoon films',point:{x:76,z:-13},zone:'lagoon'},
] as const;
export function coralCairnY(point:Point) { return seaFloorHeight(point.x,point.z); }
/** The same gate serves proximity and any future pointer interaction. */
export function nearbyCoralCairn(point:Point,y:number,mode:'land'|'surface'|'dive') {
  if(mode!=='dive'||!Number.isFinite(y)||y>SEA_SURFACE-.8)return null;
  return CORAL_CAIRNS.find(c=>waterZone(point)===c.zone &&
    Math.hypot(point.x-c.point.x,point.z-c.point.z)<3 &&
    Math.abs(y-(coralCairnY(c.point)+1))<1.8)??null;
}
