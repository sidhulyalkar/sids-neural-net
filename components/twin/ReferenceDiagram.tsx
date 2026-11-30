import {useId} from 'react';
import {jointNames,segments,type Pose} from '@/lib/twin/body';
import {speedColor,type MotionOverlay} from '@/lib/twin/motionOverlay';
import {bodyEnvelope} from '@/lib/twin/envelope';
import {jointFocus,projectReference,segmentEmphasis,type BodyFocus} from '@/lib/twin/visual';
import {viewDepth,taperedOutline} from '@/lib/twin/plateGeometry';
import {networkNodes,illustrativeEdges} from '@/lib/twin/neural';

export function BodyDiagram({pose,focus,azimuth,envelope,onFocus,local=false,motion}:{pose:Partial<Pose>;focus:BodyFocus;azimuth:number;envelope:boolean;onFocus?:(focus:BodyFocus)=>void;local?:boolean;motion?:MotionOverlay}){
 const uid=useId(),point=(j:typeof jointNames[number])=>projectReference(pose[j]!,azimuth);
 const volumes=bodyEnvelope(pose).sort((a,b)=>viewDepth(a.center,azimuth)-viewDepth(b.center,azimuth));
 const color=local?'#8ebddd':'#c2ded1',muted='#95aeb2';
 const selected=focus==='trunk'?'pelvis':focus==='arms'?'leftElbow':focus==='legs'?'rightKnee':null;
 const target=selected&&pose[selected]?point(selected):null;
 return <svg viewBox="0 0 400 390" className="h-full w-full" role="img" aria-label={local?"Local reconstructed joint rig":"Procedural body envelope and joint rig"}>
 <defs>
 <linearGradient id={uid+'-volume'} x1="0%" y1="0%" x2="100%" y2="35%"><stop stopColor="#25434a"/><stop offset=".36" stopColor="#6da99c"/><stop offset=".67" stopColor="#b6d7c8"/><stop offset="1" stopColor="#34545a"/></linearGradient>
 <linearGradient id={uid+'-selected'} x1="0%" y1="0%" x2="100%" y2="25%"><stop stopColor="#594c3c"/><stop offset=".55" stopColor="#d7b487"/><stop offset="1" stopColor="#775f48"/></linearGradient>
 <radialGradient id={uid+'-head'} cx=".36" cy=".28" r=".78"><stop stopColor="#8aada3"/><stop offset=".65" stopColor="#34535a"/><stop offset="1" stopColor="#172c34"/></radialGradient>
 </defs>
 <g fill="none" stroke={muted} strokeOpacity=".2"><ellipse cx="200" cy="345" rx="112" ry="16"/><ellipse cx="200" cy="345" rx="72" ry="10"/><path d="M77 345 H323 M200 328 V363 M200 26 V326" strokeDasharray="2 6"/><path d="M68 24 H81 M68 24 V37 M332 24 H319 M332 24 V37 M68 365 H81 M68 365 V352 M332 365 H319 M332 365 V352"/></g>
 {[0,.5,1,1.5,2].map(v=><g key={v} stroke={muted} strokeOpacity=".45"><path d={'M42 '+(345-v*158)+' h7'}/><text x="35" y={349-v*158} textAnchor="end" fontSize="9" fill={muted} stroke="none">{v.toFixed(1)}</text></g>)}
 <path d="M45 29 V345" stroke={muted} strokeOpacity=".22"/>
 <text x="23" y="373" fontSize="8" fill={muted} letterSpacing=".7">{local?"DISPLAY UNITS":"REF. UNITS"}</text>
 {motion?.ghosts.map((g,i)=><g key={g.offsetMs} opacity={.32-i*.075} pointerEvents="none">{segments.map(([a,b])=>{const p=g.pose[a],q=g.pose[b];if(!p||!q||!segmentEmphasis(a,b,focus))return null;const x=projectReference(p,azimuth),y=projectReference(q,azimuth);return <line key={a+b} x1={x[0]} y1={x[1]} x2={y[0]} y2={y[1]} stroke="#92afbf" strokeWidth="1.8" strokeLinecap="round"/>;})}</g>)}
 {envelope&&volumes.map(s=>{const a=point(s.from),b=point(s.to),active=focus==='all'||focus===s.region,highlight=focus===s.region;
  const radius=s.radius*158,ra=radius*(s.id==='torso'?.72:1.05),rb=radius*(s.id==='torso'?1.34:.68);
  const shape=taperedOutline(a,b,ra,rb);
  return <g key={s.id} opacity={active?.86:.19} onClick={onFocus?()=>onFocus(s.region):undefined} style={{cursor:onFocus?'pointer':undefined}}>
  {shape?<path d={shape} fill={'url(#'+uid+(highlight?'-selected':'-volume')+')'} fillOpacity=".64" stroke={highlight?'#e7bc86':'#9bbeb2'} strokeOpacity=".65" strokeWidth=".8"/>:<circle cx={a[0]} cy={a[1]} r={Math.max(ra,rb)} fill="#6b9990" fillOpacity=".45"/>}
  <path d={'M'+a.join(' ')+' L'+b.join(' ')} stroke="#e3efe3" strokeOpacity=".16" strokeWidth={Math.max(1,radius*.25)} strokeLinecap="round"/>
  </g>;})}
 {segments.filter(([a,b])=>pose[a]&&pose[b]).map(([a,b])=><line key={a+b} x1={point(a)[0]} y1={point(a)[1]} x2={point(b)[0]} y2={point(b)[1]} stroke={color} strokeWidth={envelope?1.15:2} opacity={segmentEmphasis(a,b,focus)?.92:.2} strokeLinecap="round"/>)}
 {jointNames.filter(j=>pose[j]).map(j=>{const [x,y]=point(j),active=focus==='all'||jointFocus(j)===focus,highlight=focus===jointFocus(j),c=motion?.speedEnabled&&/Knee|Elbow/.test(j)?speedColor(motion.speeds[j]):highlight?'#e7bc86':color;
 return <g key={j} opacity={active?1:.25} onClick={onFocus?()=>onFocus(jointFocus(j)):undefined} style={{cursor:onFocus?'pointer':undefined}}>{onFocus&&<circle cx={x} cy={y} r="13" fill="transparent"/>}
 {j==='head'&&envelope?<><ellipse cx={x} cy={y} rx="15" ry="21" fill={'url(#'+uid+'-head)'} stroke={c} strokeWidth="1"/><path d={'M'+(x-11)+' '+(y-2)+' Q'+x+' '+(y+7)+' '+(x+11)+' '+(y-2)} stroke={c} strokeOpacity=".33" fill="none"/></>:<><circle cx={x} cy={y} r={highlight||motion?.speedEnabled&&/Knee|Elbow/.test(j)?7:5} fill={c} fillOpacity=".13" stroke={c} strokeOpacity=".35" strokeWidth=".7"/><circle cx={x} cy={y} r="2.5" fill={c}/></>}</g>;})}
 {target&&<g pointerEvents="none"><circle cx={target[0]} cy={target[1]} r="13" fill="none" stroke="#e7bc86" strokeWidth="1" strokeDasharray="2 3"/><path d={'M'+target.join(' ')+' L'+(target[0]<200?91:309)+' '+target[1]+' V365'} fill="none" stroke="#e7bc86" strokeOpacity=".55"/><text x={target[0]<200?91:309} y="377" textAnchor="middle" fontSize="9" fill="#e7bc86" letterSpacing=".7">{focus.toUpperCase()}</text></g>}
 {!jointNames.some(j=>pose[j])&&<text x="200" y="190" textAnchor="middle" fontSize="12" fill={muted}>No observed joints at this time</text>}
 <text x="376" y="373" textAnchor="end" fontSize="8" fill={muted} letterSpacing=".7">{azimuth}° VIEW</text>
 </svg>;
}
export function BrainDiagram({selected,links,onSelect}:{selected:number;links:boolean;onSelect?:(index:number)=>void}){
 const uid=useId(),xy=networkNodes.map(n=>[200+n.position[0]*94,190-n.position[1]*94]);
 const neighbors=new Set<number>(illustrativeEdges.flatMap(([a,b])=>a===selected?[b]:b===selected?[a]:[]));
 return <svg viewBox="0 0 400 390" className="h-full w-full" role="img" aria-label="Illustrative neural network, not anatomical connectivity">
 <defs><radialGradient id={uid+'-field'}><stop stopColor="#78b3a5" stopOpacity=".16"/><stop offset="1" stopColor="#78b3a5" stopOpacity=".015"/></radialGradient></defs>
 <g fill="none" stroke="#92a8b8" strokeOpacity=".18"><ellipse cx="200" cy="175" rx="168" ry="124"/><ellipse cx="200" cy="175" rx="151" ry="107" strokeDasharray="2 6"/><ellipse cx="200" cy="175" rx="116" ry="81"/><path d="M32 175 H368 M200 51 V299" strokeDasharray="3 7"/></g>
 <path d="M52 176 C36 143 58 103 88 96 C105 66 146 54 181 69 C210 52 250 62 272 84 C306 86 339 116 342 151 C365 182 341 216 314 229 C300 261 267 282 229 270 C195 290 160 274 141 253 C103 260 63 234 52 176Z" fill={'url(#'+uid+'-field)'} stroke="#8fb7b3" strokeOpacity=".45"/>
 {links&&illustrativeEdges.map(([a,b])=>{const active=a===selected||b===selected;return <path key={a+'-'+b} d={'M'+xy[a].join(' ')+' Q200 175 '+xy[b].join(' ')} stroke={active?'#e7bc86':'#91b9c1'} strokeWidth={active?1.7:1} opacity={active?.9:.25} fill="none"/>;})}
 {networkNodes.map((n,i)=>{const active=i===selected,c=active?'#e7bc86':'#a6d5c7',near=links&&neighbors.has(i);return <g key={n.id} onClick={onSelect?()=>onSelect(i):undefined} style={{cursor:onSelect?'pointer':undefined}}>
 {onSelect&&<circle cx={xy[i][0]} cy={xy[i][1]} r="19" fill="transparent"/>}
 <circle cx={xy[i][0]} cy={xy[i][1]} r={active?19:10} fill={c} opacity={active?.16:.07}/>
 {active&&<circle cx={xy[i][0]} cy={xy[i][1]} r="12" fill="none" stroke={c} strokeDasharray="2 3"/>}
 <circle cx={xy[i][0]} cy={xy[i][1]} r={active?6:near?4.5:3.8} fill={c} opacity={active||near?1:.8}/>
 <text x={xy[i][0]} y={xy[i][1]+23} textAnchor="middle" fontSize="10" fontWeight={active?600:400} fill={active?'#f0d0ab':'#c1d0d3'} stroke="#0e1b23" strokeWidth="2.6" paintOrder="stroke">{n.name}</text></g>;})}
 <path d="M138 316 H262" stroke="#8fb7b3" strokeOpacity=".35"/>
 <text x="200" y="335" textAnchor="middle" fontSize="10" fill="#bacdce" letterSpacing="1.7">SCHEMATIC NETWORK</text>
 <text x="200" y="351" textAnchor="middle" fontSize="9" fill="#97a8af">Stylized envelope · not cortical anatomy</text>
 </svg>;
}
