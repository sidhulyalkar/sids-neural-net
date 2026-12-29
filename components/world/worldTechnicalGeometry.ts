import * as THREE from "three/src/Three.Core.js";
import { GeometryBatch } from "./worldGeometry";
import { terrainHeight } from "@/lib/world/model";
import { JOSHUA_GATES } from "@/lib/world/trials";
import { BIG_AIR } from "@/lib/world/bigAir";
import {
  BALANCE_BEAMS, ROCK_GARDENS, beamRiseAt, rockGardenStones,
} from "@/lib/world/technicalFeatures";

/** One batched mesh, 3 quiet rock patches and 3 beam traversals.
 * The deck geometry samples the same analytic beam support as the rider. */
export function createTechnicalGeometry(scene:THREE.Scene) {
  const batch=new GeometryBatch();
  const rock=new THREE.SphereGeometry(1,7,5);
  const box=new THREE.BoxGeometry(1,1,1);
  const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
  for(const garden of ROCK_GARDENS) {
    // The bed is part of the refined island surface. Only stones need geometry.
    for(const [i,stone] of rockGardenStones(garden).entries()){
      const y=terrainHeight(stone.x,stone.z);
      batch.add(rock,garden.zone==="desert"
        ? (i%3===0?"#c9b9a3":"#ac9a85")
        : (i%3===0?"#8f9387":"#6e8179"),
        V(stone.x,y-0.055,stone.z),
        V(stone.rx*.66,stone.height*.85,stone.rz*.69),
      );
    }
  }
  for(const beam of BALANCE_BEAMS) {
    const dx=beam.end.x-beam.start.x,dz=beam.end.z-beam.start.z;
    const length=Math.hypot(dx,dz),segments=Math.ceil(length/.24);
    const rotation=new THREE.Euler(0,Math.atan2(dx,dz),0);
    for(let i=0;i<segments;i++){
      const s=(i+.5)/segments;
      const x=beam.start.x+dx*s,z=beam.start.z+dz*s;
      const p={x,z};
      const deck=terrainHeight(x,z)+(beamRiseAt(beam,p)??0);
      batch.add(box,i%7===0?"#907258":i%4===0?"#aa906e":"#866d54",
        V(x,deck-.085,z),
        V(beam.halfWidth*2,.17,length/segments+.01),rotation);
    }
    // Tiny natural low-contrast end markers, not floaty glowing gates.
    for(const p of [beam.start,beam.end]) {
      batch.add(rock,"#9c9788",
        V(p.x,terrainHeight(p.x,p.z)-.025,p.z),
        V(.20,.08,.20));
    }
  }
  // The lip is part of the indexed ground and follows the seasonal palette.
  {
    // A low left-hand takeoff flag is visible at speed but out of the
    // skier's center lane and collision corridor.
    const x=BIG_AIR.lip.x-2.25,z=BIG_AIR.lip.z;
    const y=terrainHeight(x,z);
    batch.add(box,"#7d847f",V(x,y+.8,z),V(.09,1.6,.09));
    batch.add(box,"#be9a58",V(x+.24,y+1.47,z),V(.46,.17,.07));
  }
  // Natural paired stakes make time-trial planes readable without floating
  // sci-fi hoops. One baked material/mesh with the terrain features.
  for(const [i,gate] of JOSHUA_GATES.entries()) {
    const side=gate.halfWidth+.24;
    for(const sign of [-1,1]) {
      const x=gate.point.x+sign*gate.forward.z*side;
      const z=gate.point.z-sign*gate.forward.x*side;
      const y=terrainHeight(x,z);
      batch.add(box,i===0?"#a58b62":"#80745f",
        V(x,y+.47,z),V(.11,.94,.11));
      // A tiny angled wood marker signals gate direction when approaching.
      batch.add(box,i===0?"#dfc997":"#aa9d7b",
        V(x,y+.97,z),V(.19,.16,.18),
        new THREE.Euler(0,i*.15,0));
    }
  }
  const geometry=batch.finish();
  const material=new THREE.MeshStandardMaterial({
    vertexColors:true,roughness:.94,metalness:0,side:THREE.DoubleSide,
  });
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name="technical-rock-gardens-and-beams";
  mesh.receiveShadow=true;
  scene.add(mesh);
  return {mesh,dispose(){
    scene.remove(mesh);geometry.dispose();material.dispose();
    box.dispose();rock.dispose();
  }};
}
