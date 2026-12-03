/** Bounded, active-frame-only diagnostics; no network analytics or persistent data. */
export class FrameSampler {
  private samples: number[] = [];
  private elapsed = 0;
  reset() { this.samples = []; this.elapsed = 0; }
  add(seconds: number) {
    if (!Number.isFinite(seconds) || seconds <= 0) return null;
    this.samples.push(seconds * 1000);
    this.elapsed += seconds;
    if (this.elapsed < 3 && this.samples.length < 1024) return null;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const result = {
      fps: this.samples.length / this.elapsed,
      p50: sorted[Math.ceil(sorted.length * 0.5) - 1],
      p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
      frames: sorted.length,
    };
    this.reset();
    return result;
  }
}

/** Two consecutive slow windows avoid reacting to a single loading stall. */
export class QualityController {
  private slowWindows = 0;
  private fastWindows = 0;
  reset() { this.slowWindows = 0; this.fastWindows = 0; }
  update(fps: number, dpr: number, ceiling=dpr, p95=1000/fps) {
    if(!Number.isFinite(fps)||fps<=0||!Number.isFinite(p95)||p95<=0)return dpr;
    this.slowWindows = fps < 40 || p95 > 45 ? this.slowWindows + 1 : 0;
    this.fastWindows = fps >= 55 && p95 <= 22 ? this.fastWindows + 1 : 0;
    if (this.slowWindows >= 2) {
      this.reset();
      return Math.max(Math.min(dpr, 0.75), dpr - 0.25);
    }
    if(this.fastWindows>=4 && dpr<ceiling){
      this.reset();
      return Math.min(ceiling,dpr+.25);
    }
    return dpr;
  }
}

/** Presentation cadence only. Nearby wildlife and dog interactions stay full-rate. */
export function wildlifePoseDue(distanceToPlayer:number,distanceToDog:number,age:number){
  return distanceToPlayer<=22||distanceToDog<=8||age>=1/15;
}
export const FRAME_PHASES=["player","wildlife","dogCamera","environment","renderSubmit"] as const;
export type FramePhase=typeof FRAME_PHASES[number];
/** Local, opt-in CPU wall-time attribution. Render submission is NOT GPU timing. */
export class PhaseSampler {
  private samples:Record<FramePhase,number[]>={player:[],wildlife:[],dogCamera:[],environment:[],renderSubmit:[]};
  reset(){for(const phase of FRAME_PHASES)this.samples[phase].length=0;}
  add(phase:FramePhase,ms:number){
    const a=this.samples[phase];
    if(Number.isFinite(ms)&&ms>=0&&a.length<1024)a.push(ms);
  }
  report(){
    const result=Object.fromEntries(FRAME_PHASES.map(phase=>{
      const values=[...this.samples[phase]].sort((a,b)=>a-b),n=values.length;
      return [phase,{count:n,p50:n?values[Math.ceil(n*.5)-1]:null,p95:n?values[Math.ceil(n*.95)-1]:null,max:n?values[n-1]:null}];
    }));
    this.reset();return result;
  }
}

/** Presentation-only scheduling. Re-entry, reduced-motion changes and clock
 * resets sample immediately, even if the previous frame was just rendered. */
export class VisibleAnimationClock {
  private visible=false;
  private reduced=false;
  private last=-Infinity;
  sample(time:number,visible:boolean,hz:number,reduced=false):number|null{
    if(!visible){this.visible=false;return null;}
    if(!Number.isFinite(time)||!Number.isFinite(hz)||hz<=0)return null;
    const changed=!this.visible||this.reduced!==reduced||time<this.last;
    this.visible=true;this.reduced=reduced;
    if(!changed&&(reduced||time-this.last+1e-9<1/hz))return null;
    this.last=time;
    return reduced?0:time;
  }
}
