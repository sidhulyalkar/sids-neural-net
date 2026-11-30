import Link from 'next/link';
import {networkNodes,illustrativeEdges} from '@/lib/twin/neural';
import type {BodyFocus} from '@/lib/twin/visual';
const bodyDetails={
 all:{title:'Whole-body coordination',description:'Compare articulation across recordings and inspect repeatability of reconstructed segment geometry.',links:[['Motion cohort','/twin/cohort'],['Motion replay','/twin/replay']]},
 trunk:{title:'Posture and trunk orientation',description:'Inspect the pelvis-to-chest axis and its motion. This does not measure center of mass, balance stability or spinal anatomy.',links:[['Motion replay','/twin/replay'],['Collection guide','/twin/collect']]},
 arms:{title:'Upper-limb coordination',description:'Explore elbow and shoulder-proxy geometry, useful for describing reaching and climbing movements. Contact forces and hand grip are not observed.',links:[['Motion replay','/twin/replay'],['Motion cohort','/twin/cohort']]},
 legs:{title:'Lower-limb coordination',description:'Inspect bilateral knee and hip-proxy angles. Future board-sport analysis requires equipment and world-frame tracking, not just joint coordinates.',links:[['Motion replay','/twin/replay'],['Motion cohort','/twin/cohort']]}
} as const;
const brainDetails:Record<typeof networkNodes[number]['id'],{question:string;links:readonly (readonly [string,string])[]}>={
 frontal:{question:'How do choices adapt when the reward contingency changes?',links:[['Reversal learning','/twin/brain'],['Decision policy evaluation','/twin/simulator']]},
 premotor:{question:'How are preparatory movement patterns organized across repeated sessions?',links:[['Motion cohort','/twin/cohort'],['Motion replay','/twin/replay']]},
 sensorimotor:{question:'How does joint coordination vary during repeated physical tasks?',links:[['Motion replay','/twin/replay'],['Body dynamics','/twin/body']]},
 parietal:{question:'How does spatial recall change with pattern size?',links:[['Spatial recall task','/twin/gym']]},
 occipital:{question:'How do visual inputs support behavior? Dedicated visual experiments are not yet available.',links:[['Experiment library','/twin/gym']]},
 temporal:{question:'How do experience and retention shape decisions? Dedicated recognition tasks remain future work.',links:[['Behavioral atlas','/twin/atlas']]},
 association:{question:'How can behavioral observations be modeled across contexts?',links:[['Historical activity model','/twin/activity'],['Behavioral atlas','/twin/atlas']]}
};
function ResearchLinks({links}:{links:readonly (readonly [string,string])[]}){
 return <div className="mt-3 flex flex-wrap gap-2">{links.map(([label,href])=><Link key={href} href={href} className="rounded border border-[#a9cbbd]/30 px-3 py-2 text-xs text-[#c7e5d9] hover:bg-white/5">{label} <span aria-hidden="true">↗</span></Link>)}</div>;
}
export function BodyResearch({focus}:{focus:BodyFocus}){const d=bodyDetails[focus];return <section className="border-t border-white/10 pt-4"><h3 className="text-sm font-medium">{d.title}</h3><p className="mt-2 text-xs leading-5 text-slate-400">{d.description}</p><ResearchLinks links={d.links}/></section>;}
export function BrainResearch({selected,onSelect}:{selected:number;onSelect:(index:number)=>void}){
 const node=networkNodes[selected],detail=brainDetails[node.id];
 const neighbors=illustrativeEdges.flatMap(([a,b])=>a===selected?[b]:b===selected?[a]:[]);
 return <section className="border-t border-white/10 pt-4"><h3 className="text-sm font-medium">Research question</h3><p className="mt-2 text-sm leading-6 text-[#d7e7e0]">{detail.question}</p><p className="mt-2 text-xs leading-5 text-slate-400">These tasks explore related behavior; they do not measure or isolate this brain region.</p><ResearchLinks links={detail.links}/><h4 className="mt-4 text-xs font-medium">Illustrative graph neighbors</h4><div className="mt-2 flex flex-wrap gap-2">{neighbors.map(i=><button key={i} type="button" onClick={()=>onSelect(i)} className="rounded border border-white/15 px-3 py-2 text-xs hover:bg-white/5">{networkNodes[i].name}</button>)}</div><p className="mt-2 text-xs text-slate-400">Schematic links are not anatomical connectivity.</p></section>;
}
