"use client";
import { useMemo } from "react";
import { deriveExpeditions } from "@/lib/world/wildlens/expeditions.mjs";
import type { WorldAnimal } from "@/lib/world/wildlens/contracts";
import type { JournalCapture, JournalRegion } from "@/lib/world/wildlens/visitorJournal";
import styles from "./wildlensExperience.module.css";

export function WildLensFieldGuide({ captures, catalog, regions }: { captures: readonly JournalCapture[]; catalog: readonly WorldAnimal[]; regions: readonly JournalRegion[] }) {
  const expeditions = useMemo(() => deriveExpeditions(captures, catalog, regions), [captures, catalog, regions]);
  const discovered = useMemo(() => new Set(captures.flatMap(c => c.animalIds)), [captures]);
  if (!catalog.length) return null;
  return <div className={styles.guide}>
    <section aria-label="Field expeditions">
      <h3>Field expeditions</h3><p>Progress reflects your saved photographs. Deleting photos also removes their discovery credit.</p>
      <div className={styles.expeditions}>{expeditions.map(e => <article key={e.id}>
        <div><strong>{e.title}</strong><span>{e.found}/{e.total}</span></div>
        <progress value={e.found} max={e.total} aria-label={e.title} />
        <p>{e.description}{e.found === e.total ? " Complete." : ""}</p>
      </article>)}</div>
    </section>
    <details className={styles.fieldGuide}><summary>Wildlife field guide</summary>
      <p>Currently photographable animals, not the entire planned archive.</p>
      <ul>{catalog.map(animal => <li key={animal.id}><strong>{discovered.has(animal.id) ? animal.name : "Undiscovered animal"}</strong>
        <span>{animal.regionIds.map(id => regions.find(r => r.id === id)?.name ?? id).join(", ")}</span>
        <span>{discovered.has(animal.id) ? animal.evidence.kind === "none" ? "Virtual encounter" : "Archive connection" : "Explore this habitat to discover it"}</span>
      </li>)}</ul>
    </details>
  </div>;
}
