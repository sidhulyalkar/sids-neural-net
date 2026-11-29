import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectGlb,MAX_GLB_BYTES} from '../lib/twin/anatomyAsset';
function fixture(){return {asset:{version:'2.0'},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],nodes:[{mesh:0}],scenes:[{nodes:[0]}],scene:0};}
function glb(root:unknown){
 const json=new TextEncoder().encode(JSON.stringify(root)),n=Math.ceil(json.length/4)*4,bytes=new ArrayBuffer(28+n+36),v=new DataView(bytes);
 v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,bytes.byteLength,true);v.setUint32(12,n,true);v.setUint32(16,0x4e4f534a,true);
 new Uint8Array(bytes,20,n).fill(32);new Uint8Array(bytes,20,json.length).set(json);v.setUint32(20+n,36,true);v.setUint32(24+n,0x004e4942,true);
 return bytes;
}
test('valid static geometry and bounded stats',()=>{const b=glb(fixture());assert.deepEqual(inspectGlb(b),{bytes:b.byteLength,meshes:1,primitives:1,triangles:1});});
test('reject malformed header and excessive size',()=>{const b=glb(fixture());new DataView(b).setUint32(8,0,true);assert.throws(()=>inspectGlb(b));assert.throws(()=>inspectGlb(new ArrayBuffer(MAX_GLB_BYTES+1)));});
test('reject external resources, textures and extensions',()=>{const f=fixture();for(const data of [{...f,buffers:[{byteLength:36,uri:'https://example.org/a.bin'}]},{...f,images:[{}]},{...f,extensionsUsed:['KHR_draco_mesh_compression']},{...f,extras:{name:'custom'}}])assert.throws(()=>inspectGlb(glb(data)));});
test('reject accessor overflow and wrong triangle count',()=>{const f=fixture();assert.throws(()=>inspectGlb(glb({...f,accessors:[{...f.accessors[0],count:300}]})));assert.throws(()=>inspectGlb(glb({...f,accessors:[{...f.accessors[0],count:2}]})));});
test('reject repeated meshes, unreachable nodes and cyclic graphs',()=>{const f=fixture();for(const nodes of [[{mesh:0},{mesh:0}],[{mesh:0},{children:[]}],[{mesh:0,children:[0]}]])assert.throws(()=>inspectGlb(glb({...f,nodes})));});
