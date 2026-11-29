'use client';
import {Canvas} from '@react-three/fiber';
import {Line,OrbitControls} from '@react-three/drei';
import {jointNames,segments,type Pose} from '@/lib/twin/body';
export default function BodyScene({pose,showSegments}:{pose:Pose;showSegments:boolean}){
 return <Canvas camera={{position:[2,1.7,3],fov:45}} dpr={[1,1.5]} frameloop="demand" fallback={<p>3D unavailable. Use the schematic.</p>}>
 <ambientLight intensity={1.5}/><directionalLight position={[2,4,3]} intensity={2}/>
 <gridHelper args={[3,12,'#64788a','#263844']}/>
 {showSegments&&segments.map(([a,b])=><Line key={a+b} points={[pose[a],pose[b]]} color="#b9d6df" lineWidth={3}/>)}
 {jointNames.map(j=><mesh key={j} position={pose[j]}><sphereGeometry args={[j==='head'?.12:.035,16,12]}/><meshStandardMaterial color={j==='pelvis'?'#e8bd7c':'#75b4ad'}/></mesh>)}
 <OrbitControls target={[0,.9,0]} minDistance={2} maxDistance={6}/>
 </Canvas>;
}
