export type RecordingSource={sourceSha256?:string};
/** Private, exact-byte source identity. Cannot detect re-encoding or prove independent collection. */
export function recordingProvenance(sources:readonly RecordingSource[]){
 const hashes=sources.flatMap(s=>s.sourceSha256===undefined?[]:[s.sourceSha256]);
 if(hashes.some(h=>!/^[a-f0-9]{64}$/.test(h)))throw Error('Invalid recording source hash');
 if(hashes.length&&hashes.length!==sources.length)throw Error('Do not mix source-tracked recordings with legacy exports; reprocess using one extractor version');
 if(new Set(hashes).size!==hashes.length)throw Error('The same original video cannot appear twice in a cohort, even with different windows or session IDs');
 return hashes.length?'source-tracked' as const:'legacy-unverified' as const;
}
