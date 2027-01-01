"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { BookOpen, Download, X } from "lucide-react";
import { VisitorJournal, JOURNAL_LIMITS, discoveryProgress, filterCaptures, journalUsage, journalSightings,
  type JournalAnimal, type JournalCapture, type JournalRegion } from "@/lib/world/wildlens/visitorJournal";
import styles from "./visitorJournal.module.css";
import type { WorldAnimal } from "@/lib/world/wildlens/contracts";
import { EMPTY_COMPARISON_MANIFEST, type PublicComparisonManifest } from "@/lib/world/wildlens/comparisonManifest";
import { WildLensComparison } from "./WildLensComparison";
import { WildLensFieldGuide } from "./WildLensFieldGuide";

const defaultJournal = new VisitorJournal();
const PAGE_SIZE = 12;
const EMPTY_CATALOG: readonly WorldAnimal[] = [];
interface Props {
  open: boolean;
  onClose: () => void;
  animals: readonly JournalAnimal[];
  regions: readonly JournalRegion[];
  journal?: VisitorJournal;
  /** Increment after the capture pipeline successfully saves a photo. */
  revision?: number;
  scopeLabel?: string;
  evidenceCatalog?: readonly WorldAnimal[];
  comparisonManifest?: PublicComparisonManifest;
}
function Photo({ capture, names }: { capture: JournalCapture; names: string }) {
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const element = imageRef.current;
    if (!element) return;
    const next = URL.createObjectURL(capture.image);
    element.src = next;
    return () => { element.removeAttribute("src"); URL.revokeObjectURL(next); };
  }, [capture.image]);
  // The source is a local Blob URL, not a remote Next image.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={imageRef} alt={names ? `Island photograph: ${names}` : "Island photograph with no identified animal"} loading="lazy" />;
}
function download(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "wildlens-field-journal.json";
  document.body.append(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
function describeError(error: unknown) {
  if (error instanceof DOMException && error.name === "QuotaExceededError") return "Browser storage is full. Delete photos or free up space.";
  return error instanceof Error ? error.message : "The journal could not be accessed. Try again.";
}
export function WildLensVisitorJournal({ open, onClose, animals, regions, journal = defaultJournal, revision = 0, scopeLabel, evidenceCatalog = EMPTY_CATALOG, comparisonManifest = EMPTY_COMPARISON_MANIFEST }: Props) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const generation = useRef(0);
  const actionLock = useRef(false);
  const [stored, setCaptures] = useState<JournalCapture[]>([]);
  const captures = useMemo(() => journalSightings(stored, animals), [stored, animals]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [regionId, setRegion] = useState("");
  const [animalId, setAnimal] = useState("");
  const [repeatOnly, setRepeat] = useState(false);
  const [page, setPage] = useState(0);
  const [deletion, setDeletion] = useState<string | null>(null);
  const [comparisonId, setComparisonId] = useState<string | null>(null);
  const [clearPending, setClearPending] = useState(false);
  const refresh = useCallback(async () => {
    const request = ++generation.current;
    try {
      const list = await journal.list();
      if (request === generation.current) { setCaptures(list); setLoaded(true); setError(""); }
    } catch (e) {
      if (request === generation.current) { setLoaded(false); setError(describeError(e)); }
    }
  }, [journal]);
  useEffect(() => {
    const el = dialog.current;
    if (!el || !open) return;
    const previous = document.activeElement;
    el.showModal(); close.current?.focus();
    return () => {
      if (el.open) el.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);
  const invalidateRefresh = useCallback(() => { generation.current++; }, []);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    // Start the external storage read after the effect has registered cleanup.
    queueMicrotask(() => { if (!cancelled) void refresh(); });
    const onFocus = () => { if (!cancelled) void refresh(); };
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      invalidateRefresh();
      window.removeEventListener("focus", onFocus);
    };
  }, [open, refresh, revision, invalidateRefresh]);
  const animalNames = useMemo(() => new Map(animals.map(a => [a.id, a.name])), [animals]);
  const regionNames = useMemo(() => new Map(regions.map(r => [r.id, r.name])), [regions]);
  const progress = useMemo(() => discoveryProgress(captures, animals, regions), [captures, animals, regions]);
  const usage = journalUsage(captures);
  const filtered = useMemo(() => filterCaptures(captures, { regionId, animalId, repeatOnly }), [captures, regionId, animalId, repeatOnly]);
  const lastPage = Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);
  const visibleCaptures = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const regionOptions = [...new Set([...regions.map(r => r.id), ...captures.map(c => c.regionId)])];
  const animalOptions = [...new Set([...animals.map(a => a.id), ...captures.flatMap(c => c.animalIds)])];
  async function perform(action: () => Promise<void>, message: string, reload = false) {
    if (actionLock.current) return;
    actionLock.current = true; setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); if (reload) await refresh(); }
    catch (e) { setError(describeError(e)); }
    finally { actionLock.current = false; setBusy(false); }
  }
  if (!open) return null;
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby={title}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onKeyDown={e => e.stopPropagation()} onKeyUp={e => e.stopPropagation()}>
    <header className={styles.header}>
      <div><p className={styles.kicker}><BookOpen size={15} aria-hidden="true" /> WildLens · Field notes</p>
        <h2 id={title}>Visitor field journal</h2><p>{scopeLabel ? scopeLabel + " · " : ""}Your island photographs stay on this device until you export them.</p></div>
      <button ref={close} type="button" aria-label="Close field journal" onClick={onClose}><X size={20} aria-hidden="true" /></button>
    </header>
    {error && <p role="alert" className={styles.alert}>{error} <button type="button" onClick={() => void refresh()} disabled={busy}>Retry loading</button></p>}
    <p role="status" className={styles.status}>{notice || (!loaded && !error ? "Loading journal…" : "")}</p>
    {loaded && <>
      <section aria-label="Discovery progress" className={styles.progress}>
        <div><strong>{progress.discovered} / {progress.total}</strong> known animals photographed
          <p>{usage.count} photos · {(usage.bytes / 1048576).toFixed(1)} / {JOURNAL_LIMITS.bytes / 1048576} MiB</p></div>
        <div className={styles.regions}>{progress.regions.map(r => <div key={r.id}>
          <span>{r.name} · {r.discovered}/{r.total}</span>
          {r.total > 0 && <progress aria-label={`${r.name} discovery progress`} value={r.discovered} max={r.total} />}
        </div>)}</div>
      </section>
      <WildLensFieldGuide captures={captures} catalog={evidenceCatalog} regions={regions} />
      <section aria-label="Journal filters" className={styles.filters}>
        <label>Region<select value={regionId} onChange={e => { setRegion(e.target.value); setPage(0); }}><option value="">All regions</option>{regionOptions.map(id => <option key={id} value={id}>{regionNames.get(id) ?? id}</option>)}</select></label>
        <label>Animal<select value={animalId} onChange={e => { setAnimal(e.target.value); setPage(0); }}><option value="">All animals</option>{animalOptions.map(id => <option key={id} value={id}>{animalNames.get(id) ?? id}</option>)}</select></label>
        <label className={styles.check}><input type="checkbox" checked={repeatOnly} onChange={e => { setRepeat(e.target.checked); setPage(0); }} /> Repeat sightings only</label>
      </section>
      <p>{filtered.length} {filtered.length === 1 ? "photograph" : "photographs"}</p>
      {filtered.length === 0 && <p className={styles.empty}>{captures.length ? "No photographs match these filters." : "Your first expedition awaits. Open WildLens and photograph an island animal."}</p>}
      <ul className={styles.photos}>{visibleCaptures.map(c => {
        const names = c.animalIds.map(id => animalNames.get(id) ?? id).join(", ");
        return <li key={c.id} className={comparisonId === c.id ? styles.expandedPhoto : undefined}>{comparisonId !== c.id && <Photo capture={c} names={names} />}<div className={styles.caption}>
          <strong>{names || "Unidentified wildlife"}</strong>
          <span>{regionNames.get(c.regionId) ?? c.regionId} · <time dateTime={new Date(c.capturedAt).toISOString()}>{new Date(c.capturedAt).toLocaleDateString()}</time></span>
          {c.animalIds.some(id => evidenceCatalog.some(a => a.id === id)) && <button type="button" aria-expanded={comparisonId === c.id}
            onClick={() => setComparisonId(old => old === c.id ? null : c.id)}>{comparisonId === c.id ? "Close encounter review" : "Review encounter"}</button>}
          {comparisonId === c.id && <WildLensComparison capture={c} catalog={evidenceCatalog} manifest={comparisonManifest} />}
          {deletion === c.id ? <div className={styles.actions}><span>Delete this photo?</span><button type="button" disabled={busy} onClick={() => void perform(async () => { await journal.remove(c.id); setDeletion(null); setComparisonId(old => old === c.id ? null : old); }, "Photo deleted.", true)}>Delete</button><button type="button" onClick={() => setDeletion(null)}>Cancel</button></div>
            : <button type="button" disabled={busy} aria-label={`Delete photograph of ${names || "unidentified wildlife"}`} onClick={() => setDeletion(c.id)}>Delete photo</button>}
        </div></li>;
      })}</ul>
      {lastPage > 0 && <nav aria-label="Journal pages" className={styles.actions}><button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>Previous</button><span>Page {currentPage + 1} of {lastPage + 1}</span><button type="button" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>Next</button></nav>}
      <footer className={styles.actions}>
        <button type="button" disabled={busy || !captures.length} onClick={() => void perform(async () => download(await journal.export()), "Journal export prepared.")}><Download size={16} aria-hidden="true" /> Export all photos</button>
        {clearPending ? <><span>Delete all local photos and discovery progress?</span><button type="button" disabled={busy} onClick={() => void perform(async () => { await journal.clear(); setClearPending(false); setDeletion(null); setComparisonId(null); }, "Journal cleared.", true)}>Delete all</button><button type="button" onClick={() => setClearPending(false)}>Cancel</button></> : <button type="button" disabled={busy || !captures.length} onClick={() => setClearPending(true)}>Clear journal</button>}
      </footer>
    </>}
  </dialog>;
}
