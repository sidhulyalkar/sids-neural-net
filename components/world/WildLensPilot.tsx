"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Camera, BookOpen, X } from "lucide-react";
import { clampZoom, type CaptureFailure, type WildLensCapture, type WildLensPort } from "@/lib/world/wildlens/contracts";
import { WILDLENS_CAPTURE_CATALOG } from "@/lib/world/wildlens/captureRoster";
import { saveWildLensCapture } from "@/lib/world/wildlens/journalAdapter";
import type { VisitorJournal } from "@/lib/world/wildlens/visitorJournal";
import styles from "./wildlensPilot.module.css";
import { WildLensComparison } from "./WildLensComparison";
import type { PublicComparisonManifest } from "@/lib/world/wildlens/comparisonManifest";

const failureMessage: Record<CaptureFailure, string> = {
  busy: "A photograph is already being captured.",
  cancelled: "Capture cancelled.",
  unavailable: "Camera unavailable. Leave sports or the gallery and return to walking or swimming.",
  "context-lost": "The graphics context was lost. Close the camera and reopen the world.",
  "encoding-failed": "The image could not be encoded. Try again.",
  "image-too-large": "The photograph exceeded the image limit.",
};

export function WildLensPilot({ port, journal, onClose, onSaved, onJournal, comparisonManifest }: {
  comparisonManifest: PublicComparisonManifest;
  port: WildLensPort | null;
  journal: VisitorJournal;
  onClose: () => void;
  onSaved: () => void;
  onJournal: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const shutter = useRef<HTMLButtonElement>(null);
  const viewfinder = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [activation, setActivation] = useState<{ port: WildLensPort; ok: boolean; message: string } | null>(null);
  const active = activation?.port === port && activation?.ok;
  const pending = useRef<AbortController | null>(null);
  const committing = useRef(false);
  const [zoom, setZoom] = useState(1);
  const [gridVisible, setGridVisible] = useState(true);
  const zoomRef = useRef(1);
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
  useEffect(() => {
    if (!port) return;
    const result = port.enter();
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) setActivation({ port, ok: result.ok,
        message: result.ok ? "Camera active. Walking and swimming controls remain available." : failureMessage[result.code] });
    });
    const unsubscribe = port.subscribe?.(status => {
      if (!mounted) return;
      setActivation({port,ok:status.ok,message:status.ok ? "Camera active." : failureMessage[status.code]});
      if (!status.ok) { pending.current?.abort();setMessage(failureMessage[status.code]); }
    });
    const clear = () => { drag.current = null; port.clearInput?.(); };
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      mounted = false;
      unsubscribe?.();
      pending.current?.abort();
      clear(); port.exit();
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [port]);
  useEffect(() => {
    const frame = viewfinder.current;
    const canvas = dialog.current?.closest("[data-world-state]")?.querySelector("canvas");
    if (!frame || !canvas) return;
    const align = () => {
      const rect = canvas.getBoundingClientRect();
      Object.assign(frame.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    };
    align();
    const observer = new ResizeObserver(align); observer.observe(canvas);
    window.addEventListener("resize", align);
    window.addEventListener("scroll", align, true);
    return () => { observer.disconnect(); window.removeEventListener("resize", align); window.removeEventListener("scroll", align, true); };
  }, []);
  function changeZoom(value: number) {
    if (!active || pending.current) return;
    const next = clampZoom(Math.round(value * 10) / 10);
    zoomRef.current = next;
    port?.setZoom(next);
    setZoom(next);
  }
  function resumePhotography() {
    setSaved(null); setMessage(""); setPhase("idle");
    port?.clearInput?.(); viewfinder.current?.focus();
  }
  function controlKey(e: KeyboardEvent<HTMLDialogElement>, held: boolean) {
    e.stopPropagation();
    const key = e.key.toLowerCase();
    if (!held && ["w", "a", "s", "d"].includes(key)) { port?.move?.(key, false); return; }
    if (!active || e.altKey || e.ctrlKey || e.metaKey ||
      (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable=true]"))) return;
    if (["w", "a", "s", "d"].includes(key)) { e.preventDefault(); port?.move?.(key, held); }
    if (held && key === "g") {
      e.preventDefault();
      if (!e.repeat) setGridVisible(v => !v);
      return;
    }
    if (held && (key === "q" || key === "e")) {
      e.preventDefault();
      changeZoom(zoomRef.current + (key === "e" ? .2 : -.2));
      return;
    }
    // Tab remains native focus navigation. Space/Enter on the viewfinder
    // is the shutter; native buttons keep their own keyboard behavior.
    if (held && (key === " " || key === "enter") && e.target === viewfinder.current) {
      e.preventDefault();
      if (!e.repeat) void capture();
      return;
    }
    if (held && key.startsWith("arrow")) {
      const deltas: Record<string, [number, number]> = { arrowleft: [-18, 0], arrowright: [18, 0], arrowup: [0, -18], arrowdown: [0, 18] };
      const delta = deltas[key];
      if (delta) { e.preventDefault(); port?.aim?.(...delta); }
    }
  }
  function close(next: () => void) {
    if (committing.current) return;
    pending.current?.abort();
    port?.clearInput?.();
    next();
  }
  async function capture() {
    if (!port || !active || pending.current) return;
    port.clearInput?.();
    const controller = new AbortController();
    pending.current = controller;
    setPhase("capturing"); setMessage(""); setSaved(null);
    try {
      const result = await port.capture(controller.signal);
      if (controller.signal.aborted) return;
      if (!result.ok) {
        setPhase("error"); setMessage(failureMessage[result.code]);
        if(result.code==="unavailable"||result.code==="context-lost")setActivation({port,ok:false,message:failureMessage[result.code]});
        return;
      }
      // Do not start a transaction after closing the lens. Once the explicitly
      // requested save starts, the modal stays open until it commits or fails.
      committing.current = true;
      setPhase("saving");
      await saveWildLensCapture(journal, result.capture);
      if (controller.signal.aborted) return;
      setSaved(result.capture);
      setPhase("saved"); onSaved();
      setMessage(result.capture.animalIds.length ? "Photograph saved. Encounter recorded." : "Photograph saved. No registered wildlife recognized. Some island animals are not yet supported.");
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
    onBlur={() => { drag.current = null; port?.clearInput?.(); }}
    onKeyDown={e => controlKey(e, true)} onKeyUp={e => controlKey(e, false)}>
    <div ref={viewfinder} className={styles.frame} tabIndex={0} role="group" aria-label="Camera viewfinder. Drag or use arrow keys to aim; W A S D to move."
      onPointerDown={e => {
        if (!active || e.button !== 0) return;
        e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      }}
      onPointerMove={e => {
        const previous = drag.current;
        if (!active || !previous || previous.id !== e.pointerId) return;
        port?.aim?.(e.clientX - previous.x, e.clientY - previous.y);
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      }}
      onPointerUp={e => { drag.current = null; if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
      onPointerCancel={() => { drag.current = null; port?.clearInput?.(); }}
      onLostPointerCapture={() => { drag.current = null; port?.clearInput?.(); }}>
      <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
      {gridVisible && <div className={styles.thirds} data-composition-grid aria-hidden="true" />}
      <div className={styles.reticle} aria-hidden="true" />
    </div>
    <div className={styles.walk} role="group" aria-label="Camera touch movement">
      {([['w','Forward'],['a','Left'],['s','Back'],['d','Right']] as const).map(([key,label]) =>
        <button key={key} type="button" disabled={!active} aria-label={`Move ${label.toLowerCase()}`}
          onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);port?.move?.(key,true);}}
          onPointerUp={e=>{port?.move?.(key,false);if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}}
          onPointerCancel={()=>port?.move?.(key,false)} onLostPointerCapture={()=>port?.move?.(key,false)}>{label}</button>)}
    </div>
    <header className={styles.cameraHeader}>
      <div className={styles.brand}><Camera size={18} aria-hidden="true" /><span>WILDLENS</span><span className={styles.live}>{active ? "LIVE" : "STANDBY"}</span></div>
      <div className={styles.headerActions}>
        <button type="button" aria-label="Composition grid" aria-pressed={gridVisible} onClick={() => setGridVisible(v => !v)}><span aria-hidden="true" className={styles.gridIcon} /> <span className={styles.gridLabel}>Grid</span></button>
        <button type="button" disabled={phase === "saving"} onClick={() => close(onJournal)}><BookOpen size={18} aria-hidden="true" /> Field journal</button>
        <button type="button" aria-label="Close WildLens camera" disabled={phase === "saving"} onClick={() => close(onClose)}><X size={20} aria-hidden="true" /></button>
      </div>
    </header>
    <div className={styles.panel}>
      <div className={styles.controlRail}>
        <div className={styles.zoomControl}>
          <button type="button" aria-label="Zoom out" disabled={busy || !active || zoom <= 1} onClick={() => changeZoom(zoomRef.current - .2)}>− <kbd>Q</kbd></button>
          <label className={styles.zoom}><input aria-label="WildLens zoom" type="range" min={1} max={4} step={0.1} value={zoom} disabled={busy || !active}
            onChange={e => changeZoom(Number(e.target.value))} /><output>{zoom.toFixed(1)}×</output></label>
          <button type="button" aria-label="Zoom in" disabled={busy || !active || zoom >= 4} onClick={() => changeZoom(zoomRef.current + .2)}>+ <kbd>E</kbd></button>
        </div>
        <button ref={shutter} className={styles.shutter} type="button" aria-label="Take photograph" disabled={busy || !active} onClick={() => void capture()}>
          <span className={styles.shutterDisc}><Camera size={24} aria-hidden="true" /></span><span>{busy ? phase === "saving" ? "Saving…" : "Capturing…" : "Take photograph"}</span>
        </button>
      </div>
      <p className={styles.hints}>WASD move · Drag / arrows aim · Q / E zoom · G grid · Space shutter</p>
      <p className={styles.statusLine} role={phase === "error" || activation?.ok === false ? "alert" : "status"}>{!port ? "The camera is unavailable." : message || (activation?.port === port ? activation.message : "Activating camera…")}</p>
    </div>
    {busy && phase === "capturing" && <div className={styles.shutterCue} aria-hidden="true" />}
    {saved && <aside className={styles.review} aria-label="Captured photograph review">
      <div className={styles.reviewHeading}><div><span>CAPTURE SAVED</span><h2>{saved.animalIds.length ? "Encounter review" : "Landscape photograph"}</h2></div>
        <button type="button" aria-label="Continue photographing" onClick={resumePhotography}><X size={19} aria-hidden="true" /></button></div>
      <WildLensComparison key={saved.id} capture={saved} catalog={WILDLENS_CAPTURE_CATALOG} manifest={comparisonManifest} initiallyExpanded={saved.animalIds.length > 0} />
    </aside>}
  </dialog>;
}
