import {biomeAt} from "./biomes";
import {DESERT_JUMPS} from "./desertTrack";
import {discGolfCourseClearance,discGolfOpeningClearance} from "./discGolf";
import {distance,isWater,REGIONS,type Point} from "./model";
import {sportClearance} from "./activities";

export type JoshuaTreeSite=Point&{height:number;arms:number;rotation:number};

/** Open basin scrub is suitable, but not the steep granite shoulder or sand. */
export function joshuaHabitat(sample:ReturnType<typeof biomeAt>){
  return sample.elevation<10 && sample.slope<.65 &&
    sample.weights.desert>=.15 && sample.weights["cold-beach"]<.15;
}

// Small stands in the gaps between switchbacks. Keep the high western
// skyline open and leave the dry wash and jump sightlines unobstructed.
const BASIN_SITES=[
  [38.85,-48.1],[39.28,-52.1],[38.94,-55.83],
  [47.22,-47.8],[46.85,-51.3],[47.12,-55.1],
  [23.19,-27.42],[23.33,-15.93],
  [30.96,-18.09],[30.48,-13.65],[30.79,-10.12],[31.22,-5.21],
  [31.66,-.30],[27.18,-1.91],[40.86,-4.4],
] as const;

export function joshuaTreeSites():JoshuaTreeSite[]{
  const trees:JoshuaTreeSite[]=[];
  for(const [i,[x,z]] of BASIN_SITES.entries()){
    const p={x,z};
    if(isWater(p)||!joshuaHabitat(biomeAt(p))||sportClearance(p)||
       discGolfOpeningClearance(p,.25)||discGolfCourseClearance(p,.25)||
       REGIONS.some(r=>distance(p,r.point)<4.8)||
       DESERT_JUMPS.some(j=>distance(p,j.point)<9)||
       trees.some(t=>distance(p,t)<3.3))continue;
    trees.push({x,z,height:2.6+(i*7%11)*.25,arms:2+i%3,
      rotation:(i*2.39996)%(Math.PI*2)});
  }
  return trees;
}
