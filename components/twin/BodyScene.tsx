'use client';
import {Canvas} from '@react-three/fiber';
import {Line,OrbitControls} from '@react-three/drei';
import {Quaternion,Vector3} from 'three';
import {bodyEnvelope} from '@/lib/twin/envelope';
import {jointNames,segments,type Pose} from '@/lib/twin/body';
export default function BodyScene({pose,showSegments,showEnvelope=false}:{pose:Partial<Pose>;showSegments:boolean;showEnvelope?:boolean}){
 return <Canvas camera={{position:[2,1.7,3],fov:45}} dpr={[1,1.5]} frameloop="demand" fallback={<p>3D unavailable. Use the schematic.</p>}>
 <ambientLight intensity={1.5}/><directionalLight position={[2,4,3]} intensity={2}/>
 <gridHelper args={[3,12,'#64788a','#263844']}/>
 {showEnvelope&&bodyEnvelope(pose).map(segment=>{const quaternion=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),new Vector3(...segment.direction));return <mesh key={segment.id} position={segment.center} quaternion={quaternion}><cylinderGeometry args={[segment.radius,segment.radius,segment.length,20]}/><meshStandardMaterial color="#74afa6" transparent opacity={.24} depthWrite={false}/></mesh>;})}
 {showSegments&&segments.map(([a,b])=>{const p=pose[a],q=pose[b];return p&&q?<Line key={a+b} points={[p,q]} color="#b9d6df" lineWidth={3}/>:null;})}
 {jointNames.map(j=>{const p=pose[j];return p?<mesh key={j} position={p}><sphereGeometry args={[j==='head'?.12:.035,16,12]}/><meshStandardMaterial color={j==='pelvis'?'#e8bd7c':'#75b4ad'}/></mesh>:null;})}
 <OrbitControls target={[0,.9,0]} minDistance={2} maxDistance={6}/>
 </Canvas>;
}
