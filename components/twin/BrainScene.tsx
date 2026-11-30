'use client';
import { Canvas } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { illustrativeEdges, networkNodes } from '@/lib/twin/neural';

export default function BrainScene({ selected, showLinks=true, onSelect }: { selected: number; showLinks?: boolean; onSelect?:(index:number)=>void }) {
  return <Canvas camera={{ position: [0, 1, 5], fov: 48 }} dpr={[1, 1.5]} frameloop="demand"
    fallback={<p className="p-6 text-sm">3D unavailable. Use the region selector to explore the schematic.</p>}>
    <ambientLight intensity={1.2} />
    <directionalLight position={[3, 4, 5]} color="#e2eee4" intensity={2.4} /><directionalLight position={[-3,1,-4]} color="#8ba9c5" intensity={1.3}/>
    <mesh scale={[1.85,1.25,1]} raycast={()=>{}}><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color="#7eaaa4" roughness={.8} transparent opacity={.055} depthWrite={false}/></mesh>
    <mesh scale={[1.85, 1.25, 1]} raycast={()=>{}}>
      <sphereGeometry args={[1, 32, 24]} />
      <meshBasicMaterial color="#759bb5" wireframe transparent opacity={.075} depthWrite={false} />
    </mesh>
    {showLinks&&illustrativeEdges.map(([a,b]) => <Line key={a + '-' + b} points={[networkNodes[a].position, networkNodes[b].position]} color={a===selected||b===selected?"#e7bc86":"#648a99"} transparent opacity={a===selected||b===selected?.9:.22} lineWidth={a===selected||b===selected?2:1} />)}
    {networkNodes.map((node,i) => <mesh key={node.id} position={node.position} onClick={onSelect?e=>{e.stopPropagation();onSelect(i);}:undefined}>
      <sphereGeometry args={[selected === i ? .16 : .09, 24, 16]} />
      <meshStandardMaterial color={selected === i ? '#f0c88f' : '#82cbb8'} emissive={selected === i ? '#a76d32' : '#286e65'} emissiveIntensity={.6} />
    </mesh>)}
    <mesh position={networkNodes[selected].position} raycast={()=>{}}><sphereGeometry args={[.23,16,12]}/><meshBasicMaterial color="#e7bc86" wireframe transparent opacity={.25} depthWrite={false}/></mesh>
    <OrbitControls enablePan={false} minDistance={3} maxDistance={9} />
  </Canvas>;
}
