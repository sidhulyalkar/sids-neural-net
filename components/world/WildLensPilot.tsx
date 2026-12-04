"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, BookOpen, X } from "lucide-react";
import type { CaptureFailure, WildLensCapture, WildLensPort } from "@/lib/world/wildlens/contracts";
import { WILDLENS_PILOT_CATALOG } from "@/lib/world/wildlens/pilotCatalog";
import { saveWildLensCapture } from "@/lib/world/wildlens/journalAdapter";
import type { VisitorJournal } from "@/lib/world/wildlens/visitorJournal";
import styles from "./wildlensPilot.module.css";

// Only the species with installed capture targets contribute to pilot progress.
export const ALPINE_CAPTURE_CATALOG = WILDLENS_PILOT_CATALOG.filter(a =>
  a.id === "american-pika" || a.id === "snowshoe-hare");
export const ALPINE_CAPTURE_REGIONS = [{ id: "mountain", name: "Granite ridge" }];

const failureMessage: Record<CaptureFailure, string> = {
  busy: "A photograph is already being captured.",
  cancelled: "Capture cancelled.",
  unavailable: "Camera unavailable. Return to grounded walking mode on Granite ridge.",
  "context-lost": "The graphics context was lost. Close the camera and reopen the world.",
  "encoding-failed": "The image could not be encoded. Try again.",
  "image-too-large": "The photograph exceeded the image limit.",
};

function SavedPhoto({ capture }: { capture: WildLensCapture }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const node = image.current;
    if (!node) return;
    const url = URL.createObjectURL(capture.image);
    node.src = url;
    return () => { node.removeAttribute("src"); URL.revokeObjectURL(url); };
  }, [capture.image]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={image} alt="Your captured island photograph" className={styles.preview} />
  );
}

export function WildLensPilot({ port, journal, onClose, onSaved, onJournal }: {
  port: WildLensPort | null;
  journal: VisitorJournal;
  onClose: () => void;
  onSaved: () => void;
  onJournal: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shutter = useRef<HTMLButtonElement>(null);
  const pending = useRef<AbortController | null>(null);
  const committing = useRef(false);
  const [zoom, setZoom] = useState(1);
  const [phase, setPhase] = useState<"idle" | "capturing" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState<WildLensCapture | null>(null);
  useEffect(() => {
    const el = dialog.current;
    const previous = document.activeElement;
    if (!el) return;
    el.showModal();
    shutter.current?.focus();
    return () => {
      pending.current?.abort();
      if (el.open) el.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  function close(next: () => void) {
    if (committing.current) return;
    pending.current?.abort();
    next();
  }
  async function capture() {
    if (!port || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setPhase("capturing"); setMessage(""); setSaved(null);
    try {
      const result = await port.capture(controller.signal);
      if (controller.signal.aborted) return;
      if (!result.ok) { setPhase("error"); setMessage(failureMessage[result.code]); return; }
      // Do not start a transaction after closing the lens. Once the explicitly
      // requested save starts, the modal stays open until it commits or fails.
      committing.current = true;
      setPhase("saving");
      await saveWildLensCapture(journal, result.capture);
      if (controller.signal.aborted) return;
      setSaved(result.capture);
      setPhase("saved"); onSaved();
      setMessage(result.capture.animalIds.length ? "Photograph saved. Encounter recorded." : "Photograph saved. No verified animal in frame.");
    } catch (e) {
      if (!controller.signal.aborted) {
        setPhase("error"); setMessage(e instanceof Error ? e.message : "Unable to save the photograph.");
      }
    } finally {
      committing.current = false;
      if (pending.current === controller) pending.current = null;
    }
  }
  const busy = phase === "capturing" || phase === "saving";
  return <dialog ref={dialog} className={styles.lens} aria-label="WildLens alpine camera"
    onCancel={e => { e.preventDefault(); close(onClose); }}
    onKeyDown={e => e.stopPropagation()} onKeyUp={e => e.stopPropagation()}>
    <div className={styles.frame} aria-hidden="true"><i /><i /><i /><i /></div>
    <div className={styles.reticle} aria-hidden="true">+</div>
    <div className={styles.panel}>
      <div className={styles.heading}><div><p>WILDLENS · ALPINE PILOT</p><h2>Field camera</h2></div>
        <button type="button" aria-label="Close WildLens camera" disabled={phase === "saving"} onClick={() => close(onClose)}><X size={19} aria-hidden="true" /></button>
      </div>
      <p>Frame wildlife before opening the camera. This pilot freezes your view; zoom to inspect, or close to reposition.</p>
      <label className={styles.zoom}>Zoom <input aria-label="WildLens zoom" type="range" min={1} max={4} step={0.1} value={zoom} disabled={busy || !port}
        onChange={e => { const next = Number(e.target.value); port?.setZoom(next); setZoom(next); }} /><output>{zoom.toFixed(1)}×</output></label>
      <div className={styles.actions}>
        <button ref={shutter} type="button" disabled={busy || !port} onClick={() => void capture()}><Camera size={18} aria-hidden="true" /> {busy ? phase === "saving" ? "Saving…" : "Capturing…" : "Take photograph"}</button>
        <button type="button" disabled={phase === "saving"} onClick={() => close(onJournal)}><BookOpen size={18} aria-hidden="true" /> Field journal</button>
      </div>
      <p role={phase === "error" ? "alert" : "status"}>{!port ? "The camera is unavailable." : message}</p>
      {saved && <section aria-label="Captured photograph and evidence" className={styles.result}>
        <SavedPhoto capture={saved} />
        <div>{saved.animalIds.length === 0 ? <p>No verified wildlife. Reposition and try again.</p> :
          saved.animalIds.map(id => {
            const animal = ALPINE_CAPTURE_CATALOG.find(a => a.id === id);
            if (!animal) return null;
            return <div key={id}><strong>{animal.name}</strong>
              {animal.evidence.kind === "photo" ? <p><a href={"/photography/wild#" + animal.evidence.archiveId}>View real-world photograph</a> · {animal.evidence.confidence}</p> :
                <p>Virtual encounter; no matching owner photograph.</p>}
            </div>;
          })}</div>
      </section>}
    </div>
  </dialog>;
}
