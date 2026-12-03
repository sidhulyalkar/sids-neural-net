import * as THREE from 'three/src/Three.Core.js';
import {GeometryBatch} from './worldGeometry';
import {createFoldedBirdWingGeometry} from './worldFaunaGeometry';

export type HabitatAnimal='frog'|'chuckwalla'|'lizard'|'roadrunner';
/** Local +Z faces forward. Foot soles sit at y=0; callers fit terrain once. */
export function createHabitatAnimalGeometry(kind:HabitatAnimal){
  const b=new GeometryBatch();
  const v=(p:number[])=>new THREE.Vector3(...p);
  const add=(g:THREE.BufferGeometry,c:string,p:number[],s=[1,1,1],r=new THREE.Euler())=>{
    b.add(g,c,v(p),v(s),r);g.dispose();
  };
  const oval=(c:string,p:number[],s:number[])=>{
    const small=Math.max(...s)<.08;
    add(new THREE.SphereGeometry(1,small?5:8,4),c,p,s);
  };
  const limb=(c:string,a:number[],end:number[],radius:number,tip=radius*.7)=>{
    const from=v(a),to=v(end),delta=to.clone().sub(from);
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.clone().normalize());
    add(new THREE.CylinderGeometry(tip,radius,delta.length(),4,1,true),c,from.add(to).multiplyScalar(.5).toArray(),[1,1,1],new THREE.Euler().setFromQuaternion(q));
    // Cap exposed toe/beak/tail tips only; the root is embedded in its joint.
    if(tip<.01)add(new THREE.CircleGeometry(tip,4),c,end,[1,1,1],
      new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),delta.normalize())));
  };
  if(kind==='roadrunner'){
    const coat='#766e5d';
    oval(coat,[0,.47,0],[.16,.20,.33]);
    oval(coat,[0,.66,.22],[.095,.23,.13]);
    oval('#8d8270',[0,.84,.31],[.11,.12,.15]);
    limb('#534f43',[0,.81,.40],[0,.79,.65],.04,.004);
    for(const side of [-1,1]){
      add(createFoldedBirdWingGeometry(),'#554f43',[side*.15,.60,-.02],[1,.38,.5]);
      oval('#1b2420',[side*.092,.87,.38],[.014,.016,.016]);
      oval('#c6bda4',[side*.096,.90,.37],[.033,.013,.04]);
      const hip=[side*.08,.37,-.02],knee=[side*.10,.20,.07],ankle=[side*.11,.035,-.02];
      limb('#927358',hip,knee,.026);limb('#927358',knee,ankle,.019);
      for(const toe of [-1,1])for(const direction of [-1,1])
        limb('#927358',ankle,[side*.11+toe*.035,.012,-.02+direction*.11],.012,.006);
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*.027;
      limb(i%2?'#9b8e75':'#544e43',[x,.48,-.25],[x*1.7,.59,-.94],.032,.009);
      limb(coat,[x*.6,.94,.29],[x*.6,.99+(2-Math.abs(i-2))*.025,.23],.018,.004);
    }
  }else if(kind==='frog'){
    oval('#617c48',[0,.13,0],[.15,.12,.20]);
    oval('#7d9457',[0,.18,.14],[.16,.10,.15]);
    oval('#b2ba86',[0,.13,.21],[.12,.05,.08]);
    for(const side of [-1,1]){
      oval('#53713e',[side*.17,.105,-.11],[.10,.09,.16]);
      limb('#5d7a44',[side*.21,.09,-.20],[side*.26,.045,-.02],.04);
      limb('#5d7a44',[side*.26,.045,-.02],[side*.28,.02,-.20],.022);
      limb('#6f8a50',[side*.12,.14,.10],[side*.20,.06,.16],.025);
      limb('#6f8a50',[side*.20,.06,.16],[side*.18,.02,.27],.018);
      for(const rear of [false,true])for(let t=-1;t<=1;t++){
        const x=side*(rear?.28:.18),z=rear?-.20:.27;
        limb('#8d9c65',[x,.02,z],[x+t*.025,.009,z+(rear?-.09:.07)],.009,.005);
      }
      oval('#839452',[side*.105,.265,.16],[.045,.045,.045]);
      oval('#1d2920',[side*.126,.275,.19],[.022,.022,.022]);
    }
  }else{
    const big=kind==='chuckwalla',c=big?'#807962':'#aa9b76';
    oval(c,[0,.13,0],big?[.26,.13,.39]:[.17,.09,.32]);
    oval(c,[0,.15,.34],big?[.15,.10,.19]:[.105,.075,.15]);
    for(const side of [-1,1]){
      oval('#29302a',[side*(big?.12:.085),.19,.43],[.017,.018,.021]);
      for(const front of [-1,1]){
        const hip=[side*(big?.19:.13),.13,front*.20],elbow=[side*(big?.34:.25),.065,front*.12],foot=[side*(big?.40:.32),.02,front*.28];
        limb(c,hip,elbow,big?.055:.035);limb(c,elbow,foot,big?.035:.023);
        for(let t=-2;t<=2;t++)limb(c,foot,[foot[0]+side*(.06-Math.abs(t)*.012),.009,foot[2]+t*.032],.009,.004);
      }
    }
    let previous=[0,.09,-.29];
    for(let i=1;i<=10;i++){
      const t=i/10,next=[Math.sin(t*2.1)*.13,.045+.04*(1-t),-.29-t*(big?.76:.94)];
      limb(c,previous,next,(big?.095:.055)*(1-(i-1)/11),.006+(big?.08:.045)*(1-t));previous=next;
    }
  }
  const result=b.finish();result.computeBoundingBox();return result;
}

/** Fit four support points to a tangent orientation; preserve the authored heading. */
export function habitatAnimalTransform(x:number,z:number,heading:number,scale:number,height:(x:number,z:number)=>number,feet:readonly (readonly [number,number])[]){
  const normal=new THREE.Vector3(height(x-.1,z)-height(x+.1,z),.2,height(x,z-.1)-height(x,z+.1)).normalize();
  const rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),normal)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),heading));
  let y=-Infinity;
  for(const [fx,fz] of feet){
    const foot=new THREE.Vector3(fx*scale,0,fz*scale).applyQuaternion(rotation);
    y=Math.max(y,height(x+foot.x,z+foot.z)-foot.y);
  }
  return {position:new THREE.Vector3(x,y+.005,z),scale:new THREE.Vector3(scale,scale,scale),rotation:new THREE.Euler().setFromQuaternion(rotation)};
}
