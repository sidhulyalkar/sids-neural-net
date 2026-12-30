import * as THREE from 'three/src/Three.Core.js';
import { GeometryBatch } from './worldGeometry';

/** +Z nose, Y=0 paw support. Subtle morph rig retains one instanced draw.
 * Sources: NPS American Pika / WDFW Ochotona princeps (round ears, no visible tail,
 * compact grey-brown coat). Scale remains the island's readable stylized scale. */
export function createPikaGeometry() {
  const batch = new GeometryBatch();
  let vertices=0;
  const furRanges: [number,number,number][]=[];
  function ellipsoid(color:string, p:number[], scale:number[], segments=10, rows=6, fur=0, rotation=new THREE.Euler()) {
    const g=new THREE.SphereGeometry(1,segments,rows);
    const count=g.index!.count;
    batch.add(g,color,new THREE.Vector3(...p),new THREE.Vector3(...scale),rotation);g.dispose();
    if(fur)furRanges.push([vertices,vertices+count,fur]);
    vertices+=count;
  }
  // Low, pear-shaped trunk, with tucked haunches and legs that meet the feet.
  ellipsoid('#867b6b',[0,.154,-.026],[.145,.15,.224],20,12,1);
  for(const side of [-1,1]) {
    ellipsoid('#8d806d',[side*.092,.082,-.106],[.067,.078,.097],10,6,1);
    ellipsoid('#9d8b72',[side*.078,.081,.142],[.030,.072,.035],8,5,1);
    ellipsoid('#ad9d82',[side*.105,.029,-.086],[.043,.029,.072],10,5,1);
    ellipsoid('#b3a187',[side*.078,.023,.173],[.031,.023,.054],10,5,1);
    // Short pale toes lie in the fur; no floating spherical paws.
    for(let toe=0;toe<3;toe++)
      ellipsoid('#bfb198',[side*.078+(toe-1)*.013,.012,.212],[.005,.006,.014],4,2);
  }
  const headStart=vertices;
  // Cheek and snout taper: a pika is not a mouse with a spherical head.
  ellipsoid('#9b8c76',[0,.257,.154],[.105,.091,.116],14,9,1);
  ellipsoid('#b5a183',[0,.225,.240],[.066,.046,.060],12,6,1);
  for(const side of [-1,1]) {
    // Broad rounded ears, behind/below crown, dark interiors with pale fur rims.
    ellipsoid('#b6aa91',[side*.081,.321,.113],[.045,.046,.015],10,6,1,new THREE.Euler(0,0,-side*.23));
    ellipsoid('#625f54',[side*.082,.325,.131],[.031,.032,.006],8,5,0,new THREE.Euler(0,0,-side*.23));
    // Eyes sit against the lateral face, with a restrained eyelid rim.
    ellipsoid('#695e4e',[side*.089,.267,.207],[.013,.016,.014],6,3);
    ellipsoid('#171c18',[side*.094,.270,.213],[.009,.011,.010],6,4);
    ellipsoid('#a4afa6',[side*.098,.274,.219],[.0022,.0022,.002],4,2);
    ellipsoid('#c3b69c',[side*.024,.222,.276],[.022,.012,.014],8,5,1);
    // Tapered whiskers: three quiet strands, finite geometry in the same draw.
    for(let strand=0;strand<3;strand++) {
      const start=new THREE.Vector3(side*.034,.230,.276);
      const end=new THREE.Vector3(side*(.092+strand*.010),.224+strand*.012,.285-strand*.015);
      const g=new THREE.CylinderGeometry(.00035,.001,end.distanceTo(start),3,1);
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),end.clone().sub(start).normalize());
      batch.add(g,'#a8a08a',start.clone().add(end).multiplyScalar(.5),new THREE.Vector3(1,1,1),new THREE.Euler().setFromQuaternion(q));
      vertices+=g.index!.count;g.dispose();
    }
  }
  ellipsoid('#393b33',[0,.237,.294],[.014,.009,.009],6,4);
  const g=batch.finish(),positions=g.getAttribute('position'),colors=g.getAttribute('color');
  // Continuous spatial variation avoids per-triangle random colors and seam noise.
  for(const [start,end] of furRanges) for(let i=start;i<end;i++) {
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const pepper=Math.sin(x*173+y*91+z*137)*Math.cos(z*103-y*127);
    const dorsum=Math.max(0,Math.min(1,(y-.08)/.18));
    // Gray saddle over warmer flanks and a pale throat, in the existing fur batch.
    const throat=Math.max(0,1-Math.abs(z-.165)*11)*Math.max(0,1-Math.abs(y-.168)*16);
    const tone=1-.23*dorsum+.068*pepper+.19*throat;
    colors.setXYZ(i,colors.getX(i)*tone,colors.getY(i)*tone,colors.getZ(i)*tone);
  }
  // Relative morphs: fixed soles; breath in trunk; head turns about neck base.
  const breath=new Float32Array(positions.count*3),turn=new Float32Array(positions.count*3);
  const pivot=new THREE.Vector3(0,.236,.114),axis=new THREE.Vector3(0,1,0),p=new THREE.Vector3();
  for(let i=0;i<positions.count;i++) {
    const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
    const weight=Math.max(0,Math.min(1,(y-.065)/.10));
    if(i<headStart) {breath[i*3]=x*.025*weight;breath[i*3+1]=(y-.065)*.015*weight;}
    else {
      p.set(x,y,z).sub(pivot).applyAxisAngle(axis,.20).add(pivot);
      turn[i*3]=p.x-x;turn[i*3+1]=p.y-y;turn[i*3+2]=p.z-z;
    }
  }
  g.morphTargetsRelative=true;
  g.morphAttributes.position=[new THREE.Float32BufferAttribute(breath,3),new THREE.Float32BufferAttribute(turn,3)];
  g.computeBoundingSphere();
  // Include both signed head-turn extremes in conservative culling bounds.
  g.boundingSphere!.radius+=.04;
  return g;
}
