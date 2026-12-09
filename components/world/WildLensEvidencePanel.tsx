"use client";
import { useMemo, useState } from "react";
import { createComparisonIndex, type PublicComparisonManifest } from "@/lib/world/wildlens/comparisonManifest";
import { resolveCaptureEvidence } from "@/lib/world/wildlens/captureEvidence.mjs";
import type { WorldAnimal } from "@/lib/world/wildlens/contracts";
import type { ArchivePhoto } from "@/lib/world/wildlens/archive";
import styles from "./wildlensExperience.module.css";

function ArchiveImage({ photo, name }: { photo: ArchivePhoto; name: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? <p role="status">Archive thumbnail unavailable. Open the archive link below.</p> :
    // Local, previously published thumbnail; full-size original only on explicit archive navigation.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo.thumb} width={photo.width} height={photo.height} loading="lazy" decoding="async"
      alt={"Owner archive photograph: " + name} onError={() => setFailed(true)} className={styles.referenceImage} />;
}
export function WildLensEvidencePanel({ ids, catalog, manifest }: { ids: readonly string[]; catalog: readonly WorldAnimal[]; manifest: PublicComparisonManifest }) {
  const index = useMemo(() => createComparisonIndex(manifest), [manifest]);
  const evidence = useMemo(() => resolveCaptureEvidence(ids, catalog, index), [ids, catalog, index]);
  const [selected, setSelected] = useState("");
  const [photoIndex, setPhotoIndex] = useState(0);
  const current = evidence.find(e => e.animal.id === selected) ?? evidence[0];
  if (!current) return <p>No registered animal evidence in this photograph.</p>;
  const { animal, archive, marine, relationship } = current;
  const photo = archive?.photos[Math.min(photoIndex, archive.photos.length - 1)];
  return <section className={styles.evidence} aria-label="Real-world comparison">
    {evidence.length > 1 && <label>Compare animal <select aria-label="Compare animal" value={animal.id}
      onChange={e => { setSelected(e.target.value); setPhotoIndex(0); }}>
      {evidence.map(e => <option key={e.animal.id} value={e.animal.id}>{e.animal.name}</option>)}
    </select></label>}
    <h3>{animal.name}</h3>
    {archive && photo ? <>
      <p className={styles.scientific}>{archive.scientificName}</p>
      <p className={styles.confidence}>{archive.confidence === "sure" ? "Archive identification: confident" : archive.confidence === "likely" ? "Archive identification: likely" : "Archive identification: group only"}</p>
      {relationship === "group" && <p className={styles.confidence}>Related animal group, not an exact species match.</p>}
      <figure><ArchiveImage key={photo.id} photo={photo} name={archive.commonName} /><figcaption>Owner&apos;s real-world photograph</figcaption></figure>
      {archive.photos.length > 1 && <div className={styles.navigation}>
        <button type="button" disabled={photoIndex === 0} onClick={() => setPhotoIndex(n => n - 1)}>Previous reference</button>
        <span>{Math.min(photoIndex + 1, archive.photos.length)}/{archive.photos.length}</span>
        <button type="button" disabled={photoIndex >= archive.photos.length - 1} onClick={() => setPhotoIndex(n => n + 1)}>Next reference</button>
      </div>}
      <a href={archive.archiveHref}>View real-world photograph</a>
      {archive.marine?.href && <a href={archive.marine.href}>Related marine footage</a>}
      {archive.travel.filter(t => t.status === "ready").map(t => <a key={t.id} href={t.href}>Related travel story</a>)}
    </> : marine ? <>
      <p>{relationship === "group" ? "Related animal group, not an exact species match." : "Cataloged taxon association."}</p>
      <a href={marine.href}>View related marine evidence</a>
    </> : <p>{animal.evidence.kind === "none" ? "Virtual encounter; no matching owner photograph." : "Linked evidence is currently unavailable; no match inferred."}</p>}
  </section>;
}
