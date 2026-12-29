/** A blocked horizontal step must still advance the ascent at the last wet
 * point. The bottom is a hard limit, including on slow frames over a shelf. */
export function advanceSwimDepth(depth:number, target:number, available:number,
  exitBlocked:boolean, seconds:number) {
  const limit=Math.max(0,available);
  const goal=exitBlocked || limit<.52 ? 0 : Math.min(limit,Math.max(0,target));
  const step=2.1*Math.max(0,Math.min(seconds,.12));
  const next=Math.min(limit,depth+Math.max(-step,Math.min(step,goal-depth)));
  if(limit<.52 || (goal<=.05 && next<=.12))
    return {depth:0,target:0,surfaced:true};
  return {depth:next,target:goal,surfaced:false};
}

/** Compare progress with the attempted distance. At 144 Hz the first
 * acceleration step is only 0.31 mm and must not be treated as a collision. */
export function swimStepBlocked(attempted:number, moved:number){
  return attempted>0 && moved<attempted*.05;
}
