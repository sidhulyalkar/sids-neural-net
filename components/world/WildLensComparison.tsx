"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { WorldAnimal } from "@/lib/world/wildlens/contracts";
import type { PublicComparisonManifest } from "@/lib/world/wildlens/comparisonManifest";
import type { JournalCapture } from "@/lib/world/wildlens/visitorJournal";
import styles from "./wildlensExperience.module.css";

const EvidencePanel = dynamic(() => import("./WildLensEvidencePanel").then(m => m.WildLensEvidencePanel), {
  ssr: false, loading: () => <p role="status">Loading archive evidence…</p>,
});
export function WildLensComparison({ capture, catalog, manifest, initiallyExpanded = false }: { capture: JournalCapture; catalog: readonly WorldAnimal[]; manifest: PublicComparisonManifest; initiallyExpanded?: boolean }) {
  const image = useRef<HTMLImageElement>(null);
  const [expanded, setExpanded] = useState(initiallyExpanded && capture.animalIds.some(id => catalog.some(a => a.id === id)));
  const names = [...new Set(capture.animalIds)].flatMap(id => {
    const animal = catalog.find(a => a.id === id); return animal ? [animal.name] : [];
  });
  useEffect(() => {
    const node = image.current;
    if (!node) return;
    const url = URL.createObjectURL(capture.image);
    node.src = url;
    return () => { node.removeAttribute("src"); URL.revokeObjectURL(url); };
  }, [capture.image]);
  return <section className={styles.comparison} aria-label="Photograph comparison">
    <div className={expanded ? styles.pair : styles.single}>
      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={image} className={styles.captureImage} alt="Your captured island photograph" />
        <figcaption>Your island photograph</figcaption>
        <p>{names.length ? names.join(", ") : "No registered wildlife recognized. Some animals are not yet photographable."}</p>
      </figure>
      {expanded && <EvidencePanel ids={capture.animalIds} catalog={catalog} manifest={manifest} />}
    </div>
    {names.length > 0 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>
      {expanded ? "Hide archive comparison" : "Compare with real wildlife"}
    </button>}
  </section>;
}
