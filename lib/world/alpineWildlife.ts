import {biomeAt} from './biomes';
import {sportClearance} from './activities';
import {isWater,type Point} from './model';

export type AlpineSmallMammal='pika'|'snowshoe-hare';
/** Sparse authored encounters on the mountain shoulders, outside sports features. */
export const ALPINE_WILDLIFE:readonly {id:string;kind:AlpineSmallMammal;point:Point;heading:number}[]=[
  {id:'alpine-pika-1',kind:'pika',point:{x:-19,z:-70},heading:.7},
  {id:'alpine-pika-2',kind:'pika',point:{x:17,z:-70},heading:-1.1},
  {id:'alpine-pika-3',kind:'pika',point:{x:-13,z:-76},heading:2.4},
  {id:'alpine-snowshoe-hare-4',kind:'snowshoe-hare',point:{x:-19,z:-52},heading:1.8},
  {id:'alpine-snowshoe-hare-5',kind:'snowshoe-hare',point:{x:17,z:-40},heading:-.7},
  {id:'alpine-snowshoe-hare-6',kind:'snowshoe-hare',point:{x:23,z:-46},heading:2.8},
];
export function alpineWildlifeSiteAllowed(p:Point){
  const b=biomeAt(p);
  return !isWater(p)&&!sportClearance(p)&&b.weights.alpine>.3&&b.slope<1;
}
