/** Narrow local GLB admission profile. Not a full glTF conformance or anatomy validator. */
export const MAX_GLB_BYTES=24*1024*1024;
type RecordValue=Record<string,unknown>;
function object(x:unknown):RecordValue{
 if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Expected GLB object');
 return x as RecordValue;
}
function list(x:unknown,max:number):unknown[]{
 if(!Array.isArray(x)||x.length>max)throw Error('Invalid or oversized GLB array');
 return x;
}
function integer(x:unknown,min:number,max:number):number{
 if(typeof x!=='number'||!Number.isInteger(x)||x<min||x>max)throw Error('Invalid GLB integer');
 return x;
}
export function inspectGlb(bytes:ArrayBuffer){
 if(bytes.byteLength<28||bytes.byteLength>MAX_GLB_BYTES)throw Error('GLB must be between 28 bytes and 24 MiB');
 const view=new DataView(bytes);
 if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength)throw Error('Invalid GLB 2 header');
 const jsonLength=view.getUint32(12,true),binStart=20+jsonLength;
 if(jsonLength<2||jsonLength>2*1024*1024||jsonLength%4||binStart+8>bytes.byteLength||view.getUint32(16,true)!==0x4e4f534a)throw Error('Invalid JSON chunk');
 const binLength=view.getUint32(binStart,true);
 if(binLength%4||view.getUint32(binStart+4,true)!==0x004e4942||binStart+8+binLength!==bytes.byteLength)throw Error('Expected exactly one embedded BIN chunk');
 const root=object(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(bytes,20,jsonLength))));
 // No external URI, decoder extension, texture or embedded executable metadata.
 const stack:[unknown,number][]=[[root,0]];let visited=0;
 while(stack.length){
  const [value,depth]=stack.pop()!;
  if(++visited>250000||depth>32)throw Error('GLB metadata too complex');
  if(typeof value==='number'&&!Number.isFinite(value))throw Error('Nonfinite GLB metadata');
  if(value&&typeof value==='object'){
   for(const [key,child] of Object.entries(value)){
    if(['uri','extensions','extras','__proto__','constructor','prototype'].includes(key))throw Error('External resources, extensions and custom metadata are not supported');
    stack.push([child,depth+1]);
   }
  }
 }
 if(object(root.asset).version!=='2.0')throw Error('Expected glTF 2.0 asset');
 for(const key of ['extensionsUsed','extensionsRequired','images','textures','samplers','skins','animations','cameras'])if(root[key]!==undefined&&list(root[key],0).length)throw Error('Only static untextured geometry is supported');
 const buffers=list(root.buffers,1);
 if(buffers.length!==1||integer(object(buffers[0]).byteLength,1,binLength)<binLength-3)throw Error('Invalid embedded buffer');
 const views=list(root.bufferViews,4000).map(object);
 for(const v of views){
  integer(v.buffer,0,0);
  const offset=integer(v.byteOffset??0,0,binLength),len=integer(v.byteLength,1,binLength);
  if(offset+len>binLength)throw Error('Buffer view outside BIN chunk');
 }
 const accessors=list(root.accessors,4000).map(object);
 let accessorBytes=0;
 for(const a of accessors){
  if(a.sparse!==undefined)throw Error('Sparse accessors not supported');
  const v=views[integer(a.bufferView,0,views.length-1)],count=integer(a.count,1,1500000);
  const components=a.type==='SCALAR'?1:a.type==='VEC2'?2:a.type==='VEC3'?3:a.type==='VEC4'?4:0;
  const width=a.componentType===5120||a.componentType===5121?1:a.componentType===5122||a.componentType===5123?2:a.componentType===5125||a.componentType===5126?4:0;
  if(!components||!width)throw Error('Unsupported accessor format');
  const size=components*width,stride=integer(v.byteStride??size,size,252),offset=integer(a.byteOffset??0,0,binLength);
  if(stride%width||offset%width||(Number(v.byteOffset??0)+offset)%width||offset+(count-1)*stride+size>Number(v.byteLength))throw Error('Accessor outside buffer view');
  accessorBytes+=count*size;if(accessorBytes>64*1024*1024)throw Error('Accessor memory budget exceeded');
 }
 const meshes=list(root.meshes,1500).map(object);
 if(!meshes.length)throw Error('No mesh geometry');
 let triangles=0,primitives=0;
 for(const mesh of meshes)for(const value of list(mesh.primitives,32)){
  const p=object(value),attrs=object(p.attributes);
  if((p.mode??4)!==4||p.targets!==undefined)throw Error('Only static triangles supported');
  const pos=accessors[integer(attrs.POSITION,0,accessors.length-1)];
  if(pos.type!=='VEC3'||pos.componentType!==5126)throw Error('Expected float32 vertex positions');
  for(const key of Object.keys(attrs)){
   if(!['POSITION','NORMAL','COLOR_0','TEXCOORD_0'].includes(key))throw Error('Unsupported vertex attribute');
   const a=accessors[integer(attrs[key],0,accessors.length-1)];
   if(a.count!==pos.count)throw Error('Mismatched vertex attribute count');
  }
  if(p.material!==undefined)integer(p.material,0,list(root.materials??[],1500).length-1);
  const index=p.indices===undefined?null:accessors[integer(p.indices,0,accessors.length-1)];
  if(index&&(index.type!=='SCALAR'||![5121,5123,5125].includes(Number(index.componentType))))throw Error('Invalid triangle indices');
  const count=integer(index?.count??pos.count,3,1500000);
  if(count%3)throw Error('Triangle count must be integral');
  triangles+=count/3;primitives++;
  if(triangles>500000||primitives>2000)throw Error('Geometry exceeds local viewer budget');
 }
 const nodes=list(root.nodes,2000).map(object),parents=new Set<number>(),usedMeshes=new Set<number>();
 for(const n of nodes){
  if(n.mesh!==undefined){const m=integer(n.mesh,0,meshes.length-1);if(usedMeshes.has(m))throw Error('Repeated mesh instances not supported');usedMeshes.add(m);}
  for(const child of list(n.children??[],2000)){const i=integer(child,0,nodes.length-1);if(parents.has(i))throw Error('Repeated child node');parents.add(i);}
 }
 const scenes=list(root.scenes,1);
 if(scenes.length!==1||integer(root.scene??0,0,0)!==0)throw Error('Exactly one scene required');
 const roots=list(object(scenes[0]).nodes,2000),seen=new Set<number>();
 const walk=(value:unknown,depth:number)=>{
  const i=integer(value,0,nodes.length-1);
  if(depth>32||seen.has(i))throw Error('Invalid scene graph');
  seen.add(i);for(const child of list(nodes[i].children??[],2000))walk(child,depth+1);
 };
 for(const i of roots){if(parents.has(integer(i,0,nodes.length-1)))throw Error('Scene root has parent');walk(i,0);}
 if(seen.size!==nodes.length||!usedMeshes.size||!primitives)throw Error('Unreachable nodes or empty scene');
 return {bytes:bytes.byteLength,meshes:meshes.length,primitives,triangles};
}
