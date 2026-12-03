import {biomeAt} from './biomes';
import {sportClearance} from './activities';
import {isWater,type Point} from './model';

export type AlpineSmallMammal='pika'|'snowshoe-hare';
/** Sparse authored encounters on the mountain shoulders, outside sports features. */
export const ALPINE_WILDLIFE:readonly {kind:AlpineSmallMammal;point:Point;heading:number}[]=[
  {kind:'pika',point:{x:-19,z:-70},heading:.7},
  {kind:'pika',point:{x:17,z:-70},heading:-1.1},
  {kind:'pika',point:{x:-13,z:-76},heading:2.4},
  {kind:'snowshoe-hare',point:{x:-19,z:-52},heading:1.8},
  {kind:'snowshoe-hare',point:{x:17,z:-40},heading:-.7},
  {kind:'snowshoe-hare',point:{x:23,z:-46},heading:2.8},
];
export function alpineWildlifeSiteAllowed(p:Point){
  const b=biomeAt(p);
  return !isWater(p)&&!sportClearance(p)&&b.weights.alpine>.3&&b.slope<1;
}
