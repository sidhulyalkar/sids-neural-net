/** Offline planning/qualification utility. Not imported by the renderer. */
export function auditEncounterPlan(animals, plans, regionIds) {
  const errors = [];
  const ids = new Set(animals.map(a => a.id));
  const seen = new Set();
  const regionSet = new Set(regionIds);
  const byRegion = {};
  const byFamily = {};
  if (ids.size !== animals.length) errors.push("duplicate archive ID");
  for (const plan of plans) {
    const id = plan.archiveId;
    if (seen.has(id)) errors.push("duplicate plan: " + id);
    seen.add(id);
    if (!ids.has(id)) errors.push("unknown archive ID: " + id);
    if (!regionSet.has(plan.regionId)) errors.push("unknown region: " + id);
    for (const key of ["family", "microhabitat", "behavior", "visualCue"]) {
      if (typeof plan[key] !== "string" || !plan[key].trim()) errors.push("missing " + key + ": " + id);
    }
    for (const key of Object.keys(plan)) {
      if (!["archiveId", "regionId", "family", "microhabitat", "behavior", "visualCue"].includes(key)) errors.push("unexpected field " + key + ": " + id);
    }
    if (regionSet.has(plan.regionId)) byRegion[plan.regionId] = (byRegion[plan.regionId] || 0) + 1;
    if (typeof plan.family === "string" && /^[a-z][a-z0-9-]*$/.test(plan.family)) byFamily[plan.family] = (byFamily[plan.family] || 0) + 1;
    else errors.push("invalid family: " + id);
  }
  for (const id of ids) if (!seen.has(id)) errors.push("missing plan: " + id);
  return {errors: errors.sort(), archiveEntries: animals.length, photoReferences: animals.flatMap(a => a.photos).length, uniquePhotos: new Set(animals.flatMap(a => a.photos.map(p => p.src))).size, planned: [...ids].filter(id => seen.has(id)).length, byRegion, byFamily};
}

export function auditReadiness(animals, records, candidateSha) {
  const stages = ["geometry","placement","registration","evidence","browser"];
  const ids = new Set(animals.map(a => a.id));
  const errors = [];
  const counts = Object.fromEntries(stages.map(stage => [stage, 0]));
  const seen = new Set();
  const invalid = new Set();
  const complete = [];
  const ready = Object.create(null);
  const shaValid = typeof candidateSha === "string" && /^[0-9a-f]{40}$/.test(candidateSha);
  if (!shaValid) errors.push("invalid candidate SHA");
  if (!Array.isArray(records)) { errors.push("readiness records must be an array"); records = []; }
  for (const record of records) {
    if (!record || typeof record !== "object" || Array.isArray(record)) { errors.push("invalid readiness record"); continue; }
    const id = record.archiveId;
    if (!ids.has(id)) { errors.push("unknown readiness ID: " + id); continue; }
    if (seen.has(id)) { errors.push("duplicate readiness ID: " + id); invalid.add(id); continue; }
    seen.add(id);
    const before = errors.length;
    if (!record.proofs || typeof record.proofs !== "object" || Array.isArray(record.proofs)) { errors.push("invalid proofs: " + id); invalid.add(id); continue; }
    for (const key of Object.keys(record)) if (!["archiveId","proofs"].includes(key)) errors.push("unexpected readiness field: " + id + "/" + key);
    const valid = new Set();
    for (const [stage, proof] of Object.entries(record.proofs)) {
      if (!stages.includes(stage)) { errors.push("unknown stage: " + id + "/" + stage); continue; }
      if (!shaValid || !proof || typeof proof !== "object" || Array.isArray(proof) || proof.sha !== candidateSha || typeof proof.artifact !== "string" || !proof.artifact.trim() || proof.artifact.length > 512 || Object.keys(proof).some(k => !["sha","artifact"].includes(k))) { errors.push("missing or stale proof: " + id + "/" + stage); continue; }
      valid.add(stage);
    }
    const accepted = [];
    for (const stage of stages) {
      if (!valid.has(stage)) break;
      accepted.push(stage);
    }
    if (valid.size !== accepted.length) errors.push("noncontiguous stage evidence: " + id);
    if (errors.length !== before) invalid.add(id);
    ready[id] = accepted;
  }
  for (const id of invalid) delete ready[id];
  for (const [id, accepted] of Object.entries(ready)) {
    for (const stage of accepted) counts[stage]++;
    if (accepted.length === stages.length) complete.push(id);
  }
  return {errors: errors.sort(), candidateSha, counts, complete: complete.sort(), unqualified: [...ids].filter(id => !complete.includes(id)).sort(), ready};
}
