'use client';
import {Canvas,type ThreeEvent} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import {Box3,Group,LoadingManager,Material,Mesh,Vector3,type BufferGeometry} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {useEffect,useMemo,useRef,useState} from 'react';
import {inspectGlb,MAX_GLB_BYTES} from '@/lib/twin/anatomyAsset';
type Part={id:string;label:string;center:[number,number,number];size:[number,number,number]};
type Model={scene:Group;parts:Part[];center:[number,number,number];scale:number;stats:ReturnType<typeof inspectGlb>};
function dispose(scene:Group){
 const geometries=new Set<BufferGeometry>(),materials=new Set<Material>();
 scene.traverse(o=>{if(o instanceof Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}
function fit(scene:Group,stats:Model['stats']):Model{
 scene.updateMatrixWorld(true);
 const parts:Part[]=[];
 scene.traverse(o=>{
  if(!(o instanceof Mesh))return;
  const pos=o.geometry.getAttribute('position'),index=o.geometry.getIndex();
  if(!pos||pos.itemSize!==3||!o.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid mesh transform or vertices');
  for(let i=0;i<pos.count;i++)if(![pos.getX(i),pos.getY(i),pos.getZ(i)].every(Number.isFinite))throw Error('Nonfinite mesh vertices');
  if(index)for(let i=0;i<index.count;i++){const v=index.getX(i);if(!Number.isInteger(v)||v<0||v>=pos.count)throw Error('Invalid mesh index');}
  o.geometry.computeBoundingBox();
  const bounds=new Box3().setFromObject(o,true);
  const c=bounds.getCenter(new Vector3()),s=bounds.getSize(new Vector3());
  const center:[number,number,number]=[c.x,c.y,c.z],size:[number,number,number]=[s.x,s.y,s.z];
  if(bounds.isEmpty()||![...center,...size].every(Number.isFinite))throw Error('Invalid mesh bounds');
  parts.push({id:o.uuid,label:(o.name||'Unnamed mesh').slice(0,100),center,size});
 });
 const bounds=new Box3().setFromObject(scene,true),size=bounds.getSize(new Vector3()),c=bounds.getCenter(new Vector3()),center:[number,number,number]=[c.x,c.y,c.z],extent=Math.max(size.x,size.y,size.z);
 if(!parts.length||parts.length>2000||!Number.isFinite(extent)||extent<1e-8||extent>1e8||!center.every(Number.isFinite))throw Error('Invalid anatomy display bounds');
 return {scene,parts,center,scale:2.4/extent,stats};
}
export default function LocalAnatomyLab(){
 const [model,setModel]=useState<Model|null>(null),[selected,setSelected]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[kind,setKind]=useState<'body'|'brain'>('body'),[search,setSearch]=useState('');
 const filtered=useMemo(()=>model?.parts.filter(p=>p.label.toLowerCase().includes(search.trim().toLowerCase()))??[],[model,search]);
 const current=useRef<Model|null>(null),generation=useRef(0);
 useEffect(()=>()=>{generation.current++;if(current.current)dispose(current.current.scene);current.current=null;},[]);
 function clear(){generation.current++;if(current.current)dispose(current.current.scene);current.current=null;setModel(null);setSelected('');setSearch('');setError('');setBusy(false);}
 async function load(file:File){
  const token=++generation.current;setBusy(true);setError('');
  let scene:Group|null=null;
  try{
   if(file.size>MAX_GLB_BYTES)throw Error('Maximum file size is 24 MiB');
   const bytes=await file.arrayBuffer(),stats=inspectGlb(bytes);
   if(token!==generation.current)return;
   const manager=new LoadingManager();
   manager.setURLModifier(()=>{throw Error('External model resources are disabled');});
   const gltf=await new GLTFLoader(manager).parseAsync(bytes,'');
   scene=gltf.scene;
   if(token!==generation.current){dispose(scene);return;}
   const next=fit(scene,stats);
   if(current.current)dispose(current.current.scene);
   current.current=next;setModel(next);setSelected('');setSearch('');scene=null;
  }catch(e){if(scene)dispose(scene);if(token===generation.current)setError(e instanceof Error?e.message:'Asset rejected');}
  finally{if(token===generation.current)setBusy(false);}
 }
 const part=model?.parts.find(p=>p.id===selected);
 return <div className="grid min-w-0 gap-5 p-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:p-6">
 <div className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_center,#233b43,#090f17_75%)]">
 <div className="flex flex-wrap justify-between gap-2 p-4 text-[11px] uppercase tracking-widest text-slate-300"><span>Local asset inspection</span><span>Unverified source geometry</span></div>
 <div className="h-[340px] sm:h-[470px]">{model?<Canvas key={model.scene.uuid} camera={{position:[3,1.8,3.5],fov:42}} frameloop="demand" dpr={[1,1.5]} fallback={<p className="p-4">WebGL unavailable. Mesh metadata remains available.</p>}>
 <ambientLight intensity={1.1}/><directionalLight position={[3,4,5]} intensity={2.5} color="#e7eee4"/><directionalLight position={[-4,2,-3]} intensity={1.2} color="#8ba9ca"/>
 <group scale={model.scale}><group position={model.center.map(v=>-v) as [number,number,number]}>
 <primitive object={model.scene} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();setSelected(e.object.uuid);}}/>
 {part&&<mesh position={part.center} raycast={()=>{}}><boxGeometry args={part.size.map(v=>Math.max(v,.002/model.scale)) as [number,number,number]}/><meshBasicMaterial color="#e7bc86" wireframe transparent opacity={.65}/></mesh>}
 </group></group><OrbitControls enablePan={false} minDistance={1.5} maxDistance={10}/>
 </Canvas>:<div className="flex h-full flex-col items-center justify-center px-6 text-center"><svg viewBox="0 0 100 100" className="mb-5 h-24 w-24" aria-hidden="true"><path d="M50 8 88 29 88 72 50 93 12 72 12 29Z M12 29 50 51 88 29 M50 51 V93" fill="#91c4b2" fillOpacity=".05" stroke="#91c4b2" strokeOpacity=".65"/><circle cx="50" cy="51" r="4" fill="#e7bc86"/></svg><p className="text-xl font-light">Inspect a reference mesh</p><p className="mt-2 max-w-xs text-sm text-slate-400">Load a reviewed, geometry-only GLB from your device. No anatomy is bundled in this edition.</p></div>}</div>
 </div>
 <div className="min-w-0 space-y-5 p-2"><div><p className="text-xs uppercase tracking-widest text-[#a9cbbd]">Reference anatomy</p><h2 className="mt-2 text-2xl font-light">Anatomical asset lab</h2><p className="mt-3 text-sm leading-6 text-slate-300">Inspect named mesh parts before publication. Imported geometry is never treated as your personal anatomy or aligned to your motion model.</p></div>
 <label className="block text-sm">Intended system<select value={kind} onChange={e=>setKind(e.target.value==='brain'?'brain':'body')} className="mt-2 block w-full rounded bg-[#101820] p-3"><option value="body">Body reference</option><option value="brain">Brain reference</option></select></label>
 <label className="block text-sm">Import local anatomy GLB<input type="file" accept=".glb,model/gltf-binary" disabled={busy} className="mt-2 block max-w-full text-xs" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value='';}}/></label>
 <p className="text-xs text-slate-400">24 MiB, 500,000 triangles, static untextured geometry only. Unsupported files must be converted offline. No external resources, upload or persistence.</p>
 {busy&&<p role="status" className="text-sm">Inspecting local geometry…</p>}{error&&<p role="alert" className="break-words text-sm text-amber-300">{error}</p>}
 {model&&<><dl className="grid grid-cols-2 gap-3 border-y border-white/10 py-3 text-xs"><div><dt>Mesh parts</dt><dd className="mt-1 text-xl">{model.parts.length}</dd></div><div><dt>Declared triangles</dt><dd className="mt-1 text-xl">{model.stats.triangles.toLocaleString()}</dd></div></dl><label className="block text-sm">Search mesh names<input value={search} onChange={e=>setSearch(e.target.value)} className="mt-2 block w-full rounded bg-[#101820] p-3" placeholder="Filter source labels"/></label><p className="text-xs text-slate-400">{filtered.length}/{model.parts.length} source parts match. Selection is preserved while filtering.</p><label className="block text-sm">Mesh selection<select className="mt-2 block w-full rounded bg-[#101820] p-3" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">All parts</option>{part&&!filtered.some(p=>p.id===part.id)&&<option value={part.id}>{part.label} (selected, outside filter)</option>}{filtered.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></label><p className="break-words text-xs text-slate-400">{part?'Selected source mesh: '+part.label:'No part selected.'} Names are source labels, not verified anatomical terms.</p>{part&&<dl className="grid grid-cols-3 gap-2 text-xs">{part.size.map((v,i)=><div key={i} className="rounded bg-[#0b141d] p-2"><dt>{['X','Y','Z'][i]} extent</dt><dd className="mt-1 tabular-nums">{v.toPrecision(3)}</dd></div>)}</dl>}<p className="text-xs text-slate-400">Bounding-box extents in imported model units, not anatomical lengths.</p></>}
 <button type="button" onClick={clear} disabled={!model&&!busy&&!error} className="rounded-lg border border-white/20 px-4 py-3 text-sm disabled:opacity-40">Clear local asset</button>
 <p className="text-xs leading-5 text-slate-400">Candidate sources: <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy" className="underline" target="_blank" rel="noreferrer">Z-Anatomy</a> and <a href="https://brainder.org/research/brain-for-blender/" className="underline" target="_blank" rel="noreferrer">Brain for Blender</a>. Verify the specific asset license and attribution before redistribution. Selecting a system does not classify or validate the mesh.</p></div>
 </div>;
}
