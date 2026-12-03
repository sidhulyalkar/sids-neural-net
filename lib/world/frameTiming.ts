/** RAF timestamps can precede a resume timestamp during expensive initialization.
 * Never extrapolate physics or exponential camera smoothing backwards in time. */
export function worldFrameDelta(seconds:number):number {
  return Number.isFinite(seconds)?Math.max(0,Math.min(seconds,.05)):0;
}

/** Bounded catch-up for explicitly controlled ground approaches. Stop at the
 * first contact/phase event so the caller can transfer ownership safely.
 * Deliberately drop time beyond 300 ms rather than simulate an unbounded stall. */
export function advanceApproach<T>(initial:T,seconds:number,step:(state:T,dt:number)=>T,stop:(before:T,after:T)=>boolean){
 let state=initial,remaining=Number.isFinite(seconds)?Math.max(0,Math.min(seconds,.3)):0;
 let consumed=0,steps=0;
 while(remaining>1e-9){
  const dt=Math.min(.025,remaining),before=state;
  state=step(before,dt);remaining-=dt;consumed+=dt;steps++;
  if(stop(before,state))break;
 }
 return {state,consumed,steps};
}
