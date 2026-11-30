'use client';
import {Canvas} from '@react-three/fiber';
import {Line,OrbitControls} from '@react-three/drei';
import {Quaternion,Vector3} from 'three';
import {jointFocus,segmentEmphasis,type BodyFocus} from '@/lib/twin/visual';
import {speedColor,type MotionOverlay} from '@/lib/twin/motionOverlay';
import {bodyEnvelope} from '@/lib/twin/envelope';
import {jointNames,segments,type Pose} from '@/lib/twin/body';
export default function BodyScene({pose,showSegments,showEnvelope=false,focus='all',onFocus,motion}:{pose:Partial<Pose>;showSegments:boolean;showEnvelope?:boolean;focus?:BodyFocus;onFocus?:(focus:BodyFocus)=>void;motion?:MotionOverlay}){
 return <Canvas camera={{position:[2,1.7,3],fov:45}} dpr={[1,1.5]} frameloop="demand" fallback={<p>3D unavailable. Use the schematic.</p>}>
 <ambientLight intensity={.8}/><directionalLight position={[2,4,3]} color="#d9eee0" intensity={2.5}/><directionalLight position={[-3,1,-2]} color="#81a8c8" intensity={1.2}/>
 <gridHelper args={[3,12,'#64788a','#263844']}/>
 {motion?.ghosts.map((g,i)=><group key={g.offsetMs}>{segments.map(([a,b])=>{const p=g.pose[a],q=g.pose[b];return p&&q&&segmentEmphasis(a,b,focus)?<Line key={a+b} points={[p,q]} color="#92afbf" lineWidth={1.5} transparent opacity={.32-i*.075} depthWrite={false} raycast={()=>{}}/>:null;})}</group>)}
 {showEnvelope&&bodyEnvelope(pose).map(segment=>{const quaternion=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),new Vector3(...segment.direction));return <mesh key={segment.id} position={segment.center} quaternion={quaternion} onClick={onFocus?e=>{e.stopPropagation();onFocus(segment.region);}:undefined}><cylinderGeometry args={[segment.radius*.85,segment.radius,segment.length,24]}/><meshStandardMaterial color="#93c9b9" roughness={.55} transparent opacity={focus==='all'||focus===segment.region?.32:.065} depthWrite={false}/></mesh>;})}
 {showSegments&&segments.map(([a,b])=>{const p=pose[a],q=pose[b];return p&&q?<Line key={a+b} points={[p,q]} color="#d2e6df" lineWidth={2} transparent opacity={segmentEmphasis(a,b,focus)?.9:.16}/>:null;})}
 {jointNames.map(j=>{const p=pose[j];return p?<mesh key={j} position={p} onClick={onFocus?e=>{e.stopPropagation();onFocus(jointFocus(j));}:undefined}><sphereGeometry args={[j==='head'?.12:motion?.speedEnabled&&/Knee|Elbow/.test(j)?.052:.035,16,12]}/><meshStandardMaterial color={motion?.speedEnabled&&/Knee|Elbow/.test(j)?speedColor(motion.speeds[j]):j==='pelvis'?'#e8bd7c':'#a1cfc2'} transparent opacity={focus==='all'||jointFocus(j)===focus?1:.2}/></mesh>:null;})}
 <OrbitControls target={[0,.9,0]} minDistance={2} maxDistance={6}/>
 </Canvas>;
}
