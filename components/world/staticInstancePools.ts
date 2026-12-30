import * as THREE from "three/src/Three.Core.js";
export type PoolStats={before:number;after:number;instances:number};
/** Explicitly static owner only. Preserve exact transforms, material, geometry,
 * shadow policy and per-instance camera-cutaway access. Never batch interactive
 * meshes, colored pools, or meshes with nonidentity local transforms. */
export function compactStaticInstancePools(root:THREE.Object3D,
 whiteBases: ReadonlyMap<THREE.Material, THREE.MeshStandardMaterial> = new Map(),
):PoolStats{
 const stats:PoolStats={before:0,after:0,instances:0};
 const identity=new THREE.Matrix4(),matrix=new THREE.Matrix4();
 function visit(parent:THREE.Object3D){
  const groups=new Map<string,THREE.InstancedMesh[]>();
  for(const child of [...parent.children]){
   if(!(child instanceof THREE.InstancedMesh)){if(child instanceof THREE.Group)visit(child);continue;}
   child.updateMatrix();
   if(!child.visible||child.instanceColor||child.morphTexture||Array.isArray(child.material)||child.material.transparent||
     !child.matrix.equals(identity)||child.children.length||!child.frustumCulled)continue;
   const base = whiteBases.get(child.material) ?? child.material;
   const key=[child.geometry.uuid,base.uuid,child.castShadow,child.receiveShadow,child.layers.mask,child.renderOrder].join(":");
   const list=groups.get(key)??[];list.push(child);groups.set(key,list);
  }
  for(const list of groups.values()){
   if(list.length<2)continue;
   const first=list[0],count=list.reduce((n,m)=>n+m.count,0);
   const base = !Array.isArray(first.material) && whiteBases.get(first.material);
   const merged=new THREE.InstancedMesh(first.geometry,base || first.material,count);
   merged.name="static-pool:"+list.map(m=>m.name).join("+");
   merged.castShadow=first.castShadow;merged.receiveShadow=first.receiveShadow;
   merged.layers.mask=first.layers.mask;merged.renderOrder=first.renderOrder;
   merged.userData.sourcePools=list.map(m=>({name:m.name,count:m.count}));
   let offset=0;
   for(const source of list){
    for(let i=0;i<source.count;i++){
     source.getMatrixAt(i,matrix);
     if (base && source.material instanceof THREE.MeshStandardMaterial)
       merged.setColorAt(offset, source.material.color);
     merged.setMatrixAt(offset++,matrix);
    }
    parent.remove(source);source.dispose();
   }
   merged.instanceMatrix.needsUpdate=true;merged.computeBoundingSphere();merged.computeBoundingBox();parent.add(merged);
   stats.before+=list.length;stats.after++;stats.instances+=count;
  }
 }
 visit(root);return stats;
}
