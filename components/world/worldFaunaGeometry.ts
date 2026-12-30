import {createPikaGeometry} from './worldPikaGeometry';
import * as THREE from "three/src/Three.Core.js";
import { GeometryBatch } from "./worldGeometry";

type Profile = readonly (readonly [z: number, width: number, height: number])[];
/** Longitudinal cross-sections make the peduncle and snout part of the body. */
function profileBody(profile: Profile, sides = 12) {
  const p: number[] = [], indices: number[] = [];
  for (const [z, width, height] of profile)
    for (let j = 0; j < sides; j++) {
      const angle = j / sides * Math.PI * 2;
      p.push(Math.cos(angle) * width, Math.sin(angle) * height, z);
    }
  for (let i = 0; i < profile.length - 1; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j, b = i * sides + (j + 1) % sides;
      indices.push(a, b, a + sides, b, b + sides, a + sides);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

/** Thin closed fin in the YZ plane. Polygon triangulation preserves fork notches. */
function fin(points: readonly (readonly [number, number])[], thickness = .025) {
  const shape = new THREE.Shape();
  points.forEach(([y, z], i) => i ? shape.lineTo(y, z) : shape.moveTo(y, z));
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, steps: 1 });
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const y = p.getX(i), z = p.getY(i), x = p.getZ(i) - thickness / 2;
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

export function createFishBodyGeometry() {
  return profileBody([[-1, 0, 0], [-.9, .13, .17], [-.65, .38, .46],
    [-.3, .8, .88], [.1, 1, 1], [.5, .82, .83], [.85, .42, .46], [1, 0, 0]]);
}
export function createCaudalFinGeometry() {
  return fin([[0, .08], [.95, -.9], [.45, -.76], [0, -.4], [-.45, -.76], [-.95, -.9]], .08);
}
export function createDorsalFinGeometry() {
  return fin([[0, .7], [1, -.3], [.36, -.5], [0, -.8]], .1);
}
export function createPectoralFinGeometry() {
  return fin([[0, .65], [1, -.8], [.28, -.55], [0, -.3]], .1);
}

/** One draw per fish, with true swept fins, forked tail, and paired eyes. */
export function createFishGeometry(kind: "anchovy" | "rockfish", color: string, includeTail = true) {
  const batch = new GeometryBatch(), body = createFishBodyGeometry();
  const slender = kind === "anchovy", width = slender ? .19 : .42, height = slender ? .12 : .3;
  const add = (g: THREE.BufferGeometry, c: string, p: number[], s: number[], r = new THREE.Euler()) => {
    batch.add(g, c, new THREE.Vector3(...p), new THREE.Vector3(...s), r); g.dispose();
  };
  add(body, color, [0, 0, 0], [width, height, slender ? 1.22 : .9]);
  if (includeTail) add(createCaudalFinGeometry(), color, [0, 0, slender ? -1.12 : -.86], [1, slender ? .28 : .38, .45]);
  add(createDorsalFinGeometry(), color, [0, height * .7, -.08], [1, slender ? .16 : .28, .42]);
  for (const side of [-1, 1]) {
    add(createPectoralFinGeometry(), color, [side * width * .75, 0, .15], [1, .3, .25], new THREE.Euler(0, 0, -side * 1.1));
    add(new THREE.SphereGeometry(1, 6, 4), "#172125", [side * width * .63, height * .2, slender ? .88 : .65], [.023, .023, .023]);
  }
  return batch.finish();
}

/** Shared leopard/blacktip architecture: no cone fins or attached snout blobs. */
export function createSharkGeometry(kind: "leopard" | "blacktip") {
  const batch = new GeometryBatch(), color = kind === "leopard" ? "#7f8f86" : "#82958f";
  const add = (g: THREE.BufferGeometry, c = color, p = [0, 0, 0], s = [1, 1, 1], r = new THREE.Euler()) => {
    batch.add(g, c, new THREE.Vector3(...p), new THREE.Vector3(...s), r); g.dispose();
  };
  const body = profileBody([[-1.85, 0, 0], [-1.65, .07, .09], [-1.2, .17, .16],
    [-.55, .35, .27], [.15, .43, .3], [.8, .37, .27], [1.35, .26, .18], [1.8, .11, .075], [1.99, 0, 0]]);
  add(body);
  add(fin([[.2, .32], [.84, -.18], [.46, -.32], [.2, -.63]]));
  add(fin([[.11, -1], [.34, -1.18], [.1, -1.39]]));
  add(fin([[.08, -1.63], [.77, -2.29], [.6, -2.26], [.04, -1.99], [-.44, -2.23], [-.32, -1.93], [-.08, -1.63]]));
  for (const side of [-1, 1]) {
    add(fin([[0, .55], [.85, -.42], [.46, -.35], [0, -.15]]), color, [side * .3, -.05, 0], [1, 1, 1], new THREE.Euler(0, 0, -side * Math.PI / 2));
    add(new THREE.SphereGeometry(1, 6, 4), "#131d1d", [side * .223, .08, 1.4], [.028, .03, .036]);
  }
  if (kind === "blacktip") {
    add(fin([[.84, -.18], [.66, -.04], [.63, -.26]], .026), "#263634");
    for (const side of [-1, 1]) add(fin([[.85, -.42], [.62, -.16], [.62, -.38]], .026), "#263634", [side * .3, -.05, 0], [1, 1, 1], new THREE.Euler(0, 0, -side * Math.PI / 2));
  }
  const result = batch.finish(), colors = result.getAttribute("color");
  // Body triangles are first; sample their Y for a continuous pale underside.
  const bodyVertexCount = (9 - 1) * 12 * 6, vertices = result.getAttribute("position");
  const top = new THREE.Color(color), belly = new THREE.Color("#b4beb5"), saddle = new THREE.Color("#465750");
  for (let i = 0; i < bodyVertexCount; i++) {
    const marked = kind === "leopard" && vertices.getY(i) > .12 && Math.cos(vertices.getZ(i) * 14) > .15;
    const c = vertices.getY(i) < -.04 ? belly : marked ? saddle : top;
    colors.setXYZ(i, c.r, c.g, c.b);
  }
  return result;
}

/** XY planform, negative Z crown becomes upward thickness after X rotation. */
export function createRayWingGeometry() {
  const outline = new THREE.Shape();
  outline.moveTo(0, 1.05);
  outline.bezierCurveTo(.32, .96, 1.18, .62, 1.46, .05);
  outline.bezierCurveTo(1.08, -.18, .52, -.58, 0, -.72);
  outline.bezierCurveTo(-.52, -.58, -1.08, -.18, -1.46, .05);
  outline.bezierCurveTo(-1.18, .62, -.32, .96, 0, 1.05);
  const edge = outline.getPoints(8).slice(0, -1), n = edge.length;
  const p: number[] = [0, 0, -.12], indices: number[] = [];
  for (const scale of [.25, .5, .75, 1])
    for (const v of edge) p.push(v.x * scale, v.y * scale, -.12 * (1 - scale * scale));
  for (let j = 0; j < n; j++) indices.push(0, 1 + j, 1 + (j + 1) % n);
  for (let ring = 0; ring < 3; ring++) for (let j = 0; j < n; j++) {
    const a = 1 + ring * n + j, b = 1 + ring * n + (j + 1) % n;
    indices.push(a, a + n, b, b, a + n, b + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(indices); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

/** Curved, tapered blade with a raised midrib; 32 triangles, no alpha overdraw. */
export function createFoliageBladeGeometry(rows:4|8=8) {
  const p:number[]=[], ix:number[]=[];
  for(let row=0;row<=rows;row++) {
    const t=row/rows, width=Math.sin(Math.PI*t)*(.75+.25*t);
    for(let col=0;col<3;col++) p.push((col-1)*width,t,
      Math.sin(t*Math.PI)*.22+(col===1?.06:0)*width);
  }
  for(let row=0;row<rows;row++)for(let col=0;col<2;col++) {
    const a=row*3+col;ix.push(a,a+1,a+3,a+1,a+4,a+3);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
  g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

/** Species markings live in vertex colors, not overlapping decorative spheres. */
export function createCoastalFishGeometry(kind:"garibaldi"|"sheephead"|"kelp-bass") {
  const c=kind==="garibaldi"?"#c96b26":kind==="sheephead"?"#a96660":"#78816a";
  const g=createFishGeometry("rockfish",c), p=g.getAttribute("position"), colors=g.getAttribute("color");
  const bodyCount=7*12*6, color=new THREE.Color();
  for(let i=0;i<bodyCount;i++) {
    const z=p.getZ(i), y=p.getY(i);
    color.set(kind==="sheephead"?(Math.abs(z)>.39?"#343b38":"#a96660"):
      kind==="kelp-bass"?(y<-.07?"#b8b7a0":Math.sin(z*23+p.getX(i)*13)*Math.cos(y*29)>.3?"#414d3e":c):c);
    colors.setXYZ(i,color.r,color.g,color.b);
  }
  g.scale(kind==="garibaldi"?.72:1,kind==="garibaldi"?1.3:1,kind==="garibaldi"?.8:1);
  g.computeBoundingSphere();return g;
}

/** Continuous neck/torso and flat flippers distinguish seals from sea lions. */
export function createPinnipedGeometry(kind:"harbor-seal"|"sea-lion") {
  const lion=kind==="sea-lion",b=new GeometryBatch(),c=lion?"#79634d":"#858b82";
  const add=(g:THREE.BufferGeometry,color=c,p=[0,0,0],s=[1,1,1],r=new THREE.Euler())=>{
    b.add(g,color,new THREE.Vector3(...p),new THREE.Vector3(...s),r);g.dispose();
  };
  add(profileBody([[-1.35,0,0],[-1.17,.15,.14],[-.7,.34,.30],[-.1,.47,.42],
    [.45,lion?.39:.34,lion?.43:.30],[.84,.22,.24],[1.12,.21,.20],[1.39,.12,.10],[1.46,0,0]],16));
  for(const side of [-1,1]) {
    add(fin([[0,.22],[lion?.89:.43,-.38],[.35,-.62],[0,-.28]],.035),c,
      [side*.32,-.13,.15],[1,1,1],new THREE.Euler(0,0,-side*1.35));
    add(fin([[0,.1],[.35,-.45],[.15,-.58],[0,-.3]],.03),c,
      [side*.07,-.02,-1.17],[1,1,1],new THREE.Euler(0,0,-side*Math.PI/2));
    add(new THREE.SphereGeometry(1,8,5),"#152222",[side*.17,.105,1.16],[.027,.027,.023]);
    add(new THREE.SphereGeometry(1,8,5),lion?"#ad9471":"#b6b7a6",[side*.07,-.035,1.34],[.087,.055,.075]);
    if(lion)for(let i=0;i<4;i++){
      const from=new THREE.Vector3(side*.112,-.03+i*.012,1.358);
      const to=new THREE.Vector3(side*(.216+.011*i),-.061+i*.022,1.397-i*.022);
      const d=to.clone().sub(from);
      add(new THREE.CylinderGeometry(.0009,.003,d.length(),4),"#c9baa2",
        from.lerp(to,.5).toArray(),[1,1,1],new THREE.Euler().setFromQuaternion(
          new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())));
    }
    if(lion)add(new THREE.SphereGeometry(1,8,5),c,[side*.23,.11,.86],[.046,.08,.035]);
  }
  add(new THREE.SphereGeometry(1,8,5),"#29312d",[0,.015,1.41],[.055,.035,.025]);
  const g=b.finish(),p=g.getAttribute("position"),colors=g.getAttribute("color"),color=new THREE.Color();
  for(let i=0;i<8*16*6;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    color.set(y<-.10?(lion?"#968369":"#b1b2a3"):!lion&&Math.sin(z*31+x*43)*Math.cos(y*37-z*7)>.55?"#515e58":c);
    colors.setXYZ(i,color.r,color.g,color.b);
  }
  return g;
}

export function createAlpineSmallMammalGeometry(kind:"pika"|"snowshoe-hare") {
  if(kind==="pika") return createPikaGeometry();
  const b=new GeometryBatch(),hare=kind==="snowshoe-hare",fur=hare?"#e1e3dc":"#958776";
  const add=(c:string,p:number[],s:number[])=>{
    const g=new THREE.SphereGeometry(1,10,6);
    b.add(g,c,new THREE.Vector3(...p),new THREE.Vector3(...s));g.dispose();
  };
  add(fur,[0,hare?.26:.15,0],hare?[.19,.24,.34]:[.14,.14,.21]);
  add(fur,[0,hare?.43:.25,hare?.26:.17],hare?[.12,.14,.15]:[.105,.10,.105]);
  for(const side of [-1,1]){
    add(fur,[side*(hare?.075:.083),hare?.64:.34,hare?.24:.16],hare?[.038,.19,.044]:[.052,.059,.026]);
    if(hare){
      add(fur,[side*.13,.19,-.13],[.115,.17,.17]);
      add(fur,[side*.075,.14,.22],[.04,.11,.04]);
    }
    add("#202922",[side*(hare?.104:.09),hare?.46:.27,hare?.33:.22],[.014,.016,.012]);
    add(fur,[side*(hare?.15:.10),.045,hare?-.09:-.08],hare?[.075,.045,.18]:[.045,.035,.07]);
    add(fur,[side*.075,.04,hare?.25:.17],[.04,.04,hare?.10:.05]);
  }
  add("#514c44",[0,hare?.42:.24,hare?.40:.27],[.025,.018,.016]);
  const result=b.finish();
  if(hare){
    // Dark ear tips are fur coloration, not separate balls above the ears.
    const positions=result.getAttribute("position"),colors=result.getAttribute("color"),tip=new THREE.Color("#555a52");
    for(let i=0;i<positions.count;i++)if(positions.getY(i)>.79)colors.setXYZ(i,tip.r,tip.g,tip.b);
  }
  return result;
}

/** Tropical fish use a continuous body with color bands and thin rounded fins. */
export function createTropicalFishGeometry(kind:"clownfish"|"angelfish") {
  const angel=kind==="angelfish", b=new GeometryBatch();
  const bodyColor=angel?"#c6ad62":"#d97a29";
  const add=(g:THREE.BufferGeometry,c:string,p=[0,0,0],scale=[1,1,1],r=new THREE.Euler())=>{
    b.add(g,c,new THREE.Vector3(...p),new THREE.Vector3(...scale),r);g.dispose();
  };
  // Cross-sections at the bar boundaries keep white bands on the skin.
  const sections:Profile=[[-.70,0,0],[-.60,.06,.09],[-.46,.12,.20],[-.34,.17,.26],
    [-.26,.19,.29],[-.16,.20,.30],[.03,.21,.31],[.16,.19,.29],
    [.25,.17,.25],[.34,.14,.20],[.43,.10,.14],[.55,.05,.07],[.60,0,0]];
  const body=profileBody(sections,12),bodyCount=body.index!.count;
  add(body,bodyColor,[0,0,0],[angel?.60:1,angel?1.8:1,1]);
  add(fin([[0,.04],[.22,-.20],[.20,-.34],[-.20,-.34],[-.22,-.20]],.024),bodyColor,[0,0,-.62]);
  const dorsal=angel?[[0,.36],[.65,-.12],[.35,-.50],[0,-.57]]:[[0,.34],[.16,.1],[.15,-.25],[0,-.55]];
  add(fin(dorsal as [number,number][],.018),bodyColor,[0,angel?.35:.22,0]);
  add(fin([[0,.18],[-(angel?.58:.13),-.22],[-.12,-.48],[0,-.52]],.018),bodyColor,[0,angel?-.32:-.20,0]);
  for(const side of [-1,1]){
    add(createPectoralFinGeometry(),bodyColor,[side*(angel?.105:.18),-.05,.10],
      [.3,.21,.23],new THREE.Euler(0,0,-side*1.0));
    add(new THREE.SphereGeometry(1,8,5),"#182629",[side*(angel?.065:.102),.075,.43],[.019,.021,.019]);
  }
  const g=b.finish(),p=g.getAttribute("position"),colors=g.getAttribute("color"),c=new THREE.Color();
  for(let i=0;i<bodyCount;i++){
    const z=p.getZ(i),y=p.getY(i);
    const bar=angel?Math.abs(z-.2)<.085||Math.abs(z+.25)<.075:
      (z>=-.34&&z<=-.26)||(z>=.16&&z<=.25)||(z>=-.60&&z<=-.46);
    c.set(bar?(angel?"#303b3d":"#eee9d8"):bodyColor);
    if(y<-.12)c.multiplyScalar(.88);
    colors.setXYZ(i,c.r,c.g,c.b);
  }
  return g;
}

/** Fur-bearing otter: short forepaws, broad hind feet and a tapered tail. */
export function createSeaOtterGeometry(){
  const b=new GeometryBatch(),fur="#64503f";
  const add=(g:THREE.BufferGeometry,c:string,p:number[],s:number[],r=new THREE.Euler())=>{
    b.add(g,c,new THREE.Vector3(...p),new THREE.Vector3(...s),r);g.dispose();
  };
  const ellipsoid=(c:string,p:number[],s:number[])=>add(new THREE.SphereGeometry(1,10,6),c,p,s);
  add(profileBody([[-1.30,0,0],[-1.1,.09,.07],[-.8,.22,.17],[-.3,.32,.25],[.3,.27,.23],[.65,.19,.17],[.79,0,0]]),fur,[0,0,0],[1,1,1]);
  ellipsoid("#9c8b72",[0,.16,.75],[.24,.23,.25]);
  for(const side of [-1,1]){
    ellipsoid("#c3b499",[side*.065,.09,.94],[.10,.075,.075]);
    ellipsoid("#222b27",[side*.16,.24,.89],[.022,.024,.022]);
    ellipsoid(fur,[side*.20,.28,.68],[.055,.065,.039]);
    ellipsoid(fur,[side*.23,-.13,.35],[.085,.08,.17]);
    add(fin([[0,.15],[.22,-.15],[.16,-.36],[0,-.3]],.035),fur,[side*.19,-.13,-.65],[1,1,1],new THREE.Euler(0,0,-side*Math.PI/2));
  }
  ellipsoid("#242c29",[0,.14,1.00],[.045,.03,.025]);
  return b.finish();
}

/** Eight tapering arms follow continuous curves and remain close to the seabed. */
export function createOctopusGeometry(){
  const b=new GeometryBatch();
  const add=(g:THREE.BufferGeometry,c:string,p=new THREE.Vector3(),s=new THREE.Vector3(1,1,1))=>{
    b.add(g,c,p,s);g.dispose();
  };
  add(new THREE.SphereGeometry(1,12,8),"#8c6553",new THREE.Vector3(0,.31,-.12),new THREE.Vector3(.27,.29,.39));
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,points:THREE.Vector3[]=[];
    for(let j=0;j<=8;j++){
      const t=j/8,r=.15+t*.9,angle=a+Math.sin(t*Math.PI)*.27+t*t*.7;
      points.push(new THREE.Vector3(Math.cos(angle)*r,.06+.11*(1-t)**2,Math.sin(angle)*r));
    }
    // Scale tube radii along the curve instead of ending with a blunt cylinder.
    const curve=new THREE.CatmullRomCurve3(points),g=new THREE.TubeGeometry(curve,12,.075,5,false),p=g.getAttribute("position");
    for(let j=0;j<=12;j++){
      const t=j/12,center=curve.getPointAt(t),radiusScale=1-.94*t;
      for(let k=0;k<=5;k++){
        const index=j*6+k;
        p.setXYZ(index,center.x+(p.getX(index)-center.x)*radiusScale,
          center.y+(p.getY(index)-center.y)*radiusScale,center.z+(p.getZ(index)-center.z)*radiusScale);
      }
    }
    g.computeVertexNormals();add(g,i%2?"#a27662":"#956653");
  }
  for(const side of [-1,1]){
    add(new THREE.SphereGeometry(1,8,5),"#aa8266",new THREE.Vector3(side*.23,.34,.12),new THREE.Vector3(.065,.07,.075));
    add(new THREE.SphereGeometry(1,8,5),"#222b26",new THREE.Vector3(side*.27,.35,.16),new THREE.Vector3(.035,.015,.027));
  }
  return b.finish();
}

/** Folded wing lies against the flank, with the primary tips below the shoulder. */
export function createFoldedBirdWingGeometry(){
  return fin([[0,.12],[-.18,.23],[-.72,-.08],[-1,-.40],[-.52,-.32],[-.10,-.16]],.055);
}
