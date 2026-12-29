/** Offline visual review; does not claim rendering or acceptance. */
export function validateReviewManifest(manifest, archiveIds) {
  const errors=[];
  const views=["front","side","rear","three-quarter","gameplay","max-zoom","motion"];
  if (!manifest || manifest.schemaVersion!==1 || !/^[0-9a-f]{40}$/.test(manifest.candidateSha || "") || !Array.isArray(manifest.animals)) return ["invalid review manifest"];
  if (manifest.animals.length>archiveIds.length) errors.push("too many animal records");
  const ids=new Set(archiveIds),seen=new Set();
  for (const animal of manifest.animals) {
    if (!animal || typeof animal!=="object") {errors.push("invalid animal record");continue;}
    const id=animal.archiveId;
    if (!ids.has(id)) errors.push("unknown archive ID: "+id);
    if (seen.has(id)) errors.push("duplicate animal: "+id);
    seen.add(id);
    if (typeof animal.worldId!=="string" || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(animal.worldId)) errors.push("invalid world ID: "+id);
    if (!animal.views || typeof animal.views!=="object" || Array.isArray(animal.views)) {errors.push("missing views: "+id);continue;}
    const used=new Set();
    for (const [view,path] of Object.entries(animal.views)) {
      if (!views.includes(view)) errors.push("unknown view: "+id+"/"+view);
      if (typeof path!=="string" || path.length>240 || !/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.png$/.test(path) || path.split("/").some(p=>p==="."||p==="..")) errors.push("unsafe PNG path: "+id+"/"+view);
      if (used.has(path)) errors.push("reused screenshot: "+id+"/"+view);
      used.add(path);
    }
  }
  return errors.sort();
}

export function renderReviewSheet(manifest, imageFor, names) {
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const views=["front","side","rear","three-quarter","gameplay","max-zoom","motion"];
  const cards=manifest.animals.map(animal=>{
    const figures=views.map(view=>{
      const path=animal.views[view];
      if (!path) return `<figure class="missing"><div>Not supplied</div><figcaption>${esc(view)}</figcaption></figure>`;
      const image=imageFor(path);
      if (!image || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(image.uri) || !Number.isInteger(image.width) || image.width<1 || !Number.isInteger(image.height) || image.height<1) throw new Error("invalid PNG payload: "+path);
      return `<figure><img loading="lazy" src="${image.uri}" alt="${esc(names[animal.archiveId] || animal.archiveId)}: ${esc(view)}"><figcaption>${esc(view)} · ${image.width} × ${image.height}</figcaption></figure>`;
    }).join("");
    return `<section><h2>${esc(names[animal.archiveId] || animal.archiveId)}</h2><p>Archive: ${esc(animal.archiveId)} · World: ${esc(animal.worldId)} · Views: ${Object.keys(animal.views).length}/7</p><div class="grid">${figures}</div><p class="review">Review: silhouette · proportions · distinctive anatomy · coloration · terrain contact · motion · zoom readability. Missing views are not passed. A motion still is not proof of locomotion.</p></section>`;
  }).join("");
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>WildLens visual review</title><style>body{font:15px system-ui;background:#f4f1e8;color:#23332e;margin:0;padding:24px}main{max-width:1440px;margin:auto}section{border:1px solid #c8c9bc;border-radius:12px;background:white;padding:16px;margin:20px 0;break-inside:avoid}h1,h2{margin:0 0 8px}p{overflow-wrap:anywhere}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}figure{margin:0;background:#edf0ea;border-radius:6px;overflow:hidden}img{width:100%;height:160px;object-fit:contain;display:block;background:#d9ded7}figcaption{padding:8px}.missing div{height:160px;display:grid;place-items:center;color:#52645b}.review{font-size:13px;color:#52645b}@media print{body{padding:0}img{height:115px}}</style><main><h1>WildLens visual review</h1><p>Candidate ${esc(manifest.candidateSha)} · ${manifest.animals.length} animal records</p><p>Offline review of supplied screenshots only. This does not render assets, verify animal identity, establish frame timing or approve release.</p>${cards}</main></html>`;
}
