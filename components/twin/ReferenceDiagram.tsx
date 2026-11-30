import {jointNames,segments,type Pose} from '@/lib/twin/body';
import {speedColor,type MotionOverlay} from '@/lib/twin/motionOverlay';
import {bodyEnvelope} from '@/lib/twin/envelope';
import {jointFocus,projectReference,segmentEmphasis,type BodyFocus} from '@/lib/twin/visual';
import {networkNodes,illustrativeEdges} from '@/lib/twin/neural';

export function BodyDiagram({pose,focus,azimuth,envelope,onFocus,local=false,motion}:{pose:Partial<Pose>;focus:BodyFocus;azimuth:number;envelope:boolean;onFocus?:(focus:BodyFocus)=>void;local?:boolean;motion?:MotionOverlay}){
 const point=(j:typeof jointNames[number])=>projectReference(pose[j]!,azimuth);
 return <svg viewBox="0 0 400 390" className="h-full w-full" role="img" aria-label={local?"Local reconstructed joint rig":"Procedural body envelope and joint rig"}>
 <defs><linearGradient id="body-volume" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#a7d5c5"/><stop offset="1" stopColor="#466c72"/></linearGradient></defs>
 <g stroke="#8da3aa" strokeOpacity=".19" fill="none"><ellipse cx="200" cy="345" rx="107" ry="15"/><ellipse cx="200" cy="345" rx="69" ry="9"/><path d="M82 345 H318 M200 328 V362 M200 26 V328" strokeDasharray="3 7"/></g>
 {[0,.5,1,1.5].map(v=><g key={v} stroke="#8da3aa" strokeOpacity=".35"><path d={'M47 '+(345-v*158)+' h6'}/><text x="40" y={349-v*158} textAnchor="end" fontSize="9" fill="#97a8af" stroke="none">{v.toFixed(1)}</text></g>)}
 <text x="23" y="367" fontSize="9" fill="#97a8af">{local?"DISPLAY UNITS":"REF. UNITS"}</text>
 {motion?.ghosts.map((g,i)=><g key={g.offsetMs} opacity={.32-i*.075} pointerEvents="none">{segments.map(([a,b])=>{const p=g.pose[a],q=g.pose[b];if(!p||!q||!segmentEmphasis(a,b,focus))return null;const x=projectReference(p,azimuth),y=projectReference(q,azimuth);return <line key={a+b} x1={x[0]} y1={x[1]} x2={y[0]} y2={y[1]} stroke="#92afbf" strokeWidth="1.8" strokeLinecap="round"/>;})}</g>)}
 {envelope&&bodyEnvelope(pose).map(s=>{const a=point(s.from),b=point(s.to),active=focus==='all'||focus===s.region;return <g key={s.id} opacity={active?.76:.13} onClick={onFocus?()=>onFocus(s.region):undefined} style={{cursor:onFocus?'pointer':undefined}}><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="url(#body-volume)" strokeWidth={s.radius*316} strokeLinecap="round" opacity=".32"/><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#b2d6ce" strokeWidth={s.radius*270} strokeLinecap="round" opacity=".10"/></g>;})}
 {segments.filter(([a,b])=>pose[a]&&pose[b]).map(([a,b])=><line key={a+b} x1={point(a)[0]} y1={point(a)[1]} x2={point(b)[0]} y2={point(b)[1]} stroke="#d4e5e0" strokeWidth="1.8" opacity={segmentEmphasis(a,b,focus)?.92:.19} strokeLinecap="round"/>)}
 {jointNames.filter(j=>pose[j]).map(j=>{const [x,y]=point(j),active=focus==='all'||jointFocus(j)===focus;return <g key={j} opacity={active?1:.22} onClick={onFocus?()=>onFocus(jointFocus(j)):undefined} style={{cursor:onFocus?'pointer':undefined}}>{onFocus&&<circle cx={x} cy={y} r="12" fill="transparent"/>}{j==='head'?<ellipse cx={x} cy={y} rx="15" ry="21" fill="#233e45" stroke="#a6cfc4" strokeWidth="1.4"/>:<><circle cx={x} cy={y} r={motion?.speedEnabled&&/Knee|Elbow/.test(j)?9:6} fill={motion?.speedEnabled&&/Knee|Elbow/.test(j)?speedColor(motion.speeds[j]):'#7db2a4'} opacity=".24"/><circle cx={x} cy={y} r="2.8" fill={motion?.speedEnabled&&/Knee|Elbow/.test(j)?speedColor(motion.speeds[j]):j==='pelvis'?'#dfb785':'#c7e8dc'}/></>}</g>;})}
 </svg>;
}
export function BrainDiagram({selected,links,onSelect}:{selected:number;links:boolean;onSelect?:(index:number)=>void}){
 const xy=networkNodes.map(n=>[200+n.position[0]*94,190-n.position[1]*94]);
 return <svg viewBox="0 0 400 390" className="h-full w-full" role="img" aria-label="Illustrative neural network, not anatomical connectivity">
 <g fill="none" stroke="#92a8b8" strokeOpacity=".15"><ellipse cx="200" cy="175" rx="164" ry="119"/><ellipse cx="200" cy="175" rx="148" ry="103" strokeDasharray="2 7"/><path d="M36 175 H364 M200 56 V294" strokeDasharray="3 7"/></g>
 {links&&illustrativeEdges.map(([a,b])=>{const active=a===selected||b===selected;return <path key={a+'-'+b} d={'M'+xy[a].join(' ')+' Q200 175 '+xy[b].join(' ')} stroke={active?'#e7bc86':'#91b9c1'} strokeWidth={active?1.8:1} opacity={active?.9:.24} fill="none"/>;})}
 {networkNodes.map((n,i)=><g key={n.id} onClick={onSelect?()=>onSelect(i):undefined} style={{cursor:onSelect?'pointer':undefined}}>{onSelect&&<circle cx={xy[i][0]} cy={xy[i][1]} r="18" fill="transparent"/>}<circle cx={xy[i][0]} cy={xy[i][1]} r={i===selected?19:10} fill={i===selected?'#e7bc86':'#91c9bc'} opacity=".11"/><circle cx={xy[i][0]} cy={xy[i][1]} r={i===selected?6:3.8} fill={i===selected?'#e7bc86':'#91c9bc'}/><text x={xy[i][0]} y={xy[i][1]+24} textAnchor="middle" fontSize="10" fill={i===selected?'#f0d0ab':'#b6c8ce'}>{n.name}</text></g>)}
 <text x="200" y="327" textAnchor="middle" fontSize="10" fill="#97a8af" letterSpacing="2">SCHEMATIC NETWORK</text>
 </svg>;
}
