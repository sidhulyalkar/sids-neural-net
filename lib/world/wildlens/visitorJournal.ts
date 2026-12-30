// Provisional journal boundary. Adapt the canonical WildLens capture/discovery
// contract here when CONTRACTS.md is published; no renderer dependency.
export interface JournalCapture {
  id: string;
  capturedAt: number;
  regionId: string;
  animalIds: readonly string[];
  image: Blob;
}
export interface JournalAnimal {
  id: string;
  name: string;
  regionIds: readonly string[];
}
export interface JournalRegion { id: string; name: string }
export interface JournalLimits { count: number; bytes: number; imageBytes: number }
export const JOURNAL_LIMITS: Readonly<JournalLimits> = {
  count: 200, bytes: 32 * 1024 * 1024, imageBytes: 2 * 1024 * 1024,
};
export const JOURNAL_DB = "wildlens-visitor-journal";
export const JOURNAL_VERSION = 2;
const STORE = "captures";
export type JournalErrorCode = "invalid" | "full" | "duplicate" | "unavailable";
export class JournalError extends Error {
  constructor(readonly code: JournalErrorCode, message: string) { super(message); this.name = "JournalError"; }
}
export function normalizeCapture(c: JournalCapture, limits = JOURNAL_LIMITS): JournalCapture {
  const validId = (id: unknown): id is string => typeof id === "string" && id.trim().length > 0 && id.length <= 128;
  if (!validId(c.id) || !validId(c.regionId) || !Number.isSafeInteger(c.capturedAt) || c.capturedAt < 0 ||
      c.capturedAt > 8640000000000000 || !Array.isArray(c.animalIds) || c.animalIds.length > 64 ||
      !c.animalIds.every(validId) || !(c.image instanceof Blob) || !c.image.size ||
      !["image/jpeg", "image/png", "image/webp"].includes(c.image.type)) {
    throw new JournalError("invalid", "Invalid WildLens capture.");
  }
  if (c.image.size > limits.imageBytes) throw new JournalError("full", "This photo exceeds the individual image limit.");
  return { id: c.id, capturedAt: c.capturedAt, regionId: c.regionId, animalIds: [...new Set(c.animalIds)], image: c.image };
}
export function journalUsage(captures: readonly JournalCapture[]) {
  return { count: captures.length, bytes: captures.reduce((n, c) => n + c.image.size, 0) };
}
export function checkCapacity(existing: readonly JournalCapture[], capture: JournalCapture, limits = JOURNAL_LIMITS) {
  if (existing.some(c => c.id === capture.id)) throw new JournalError("duplicate", "This capture is already saved.");
  const usage = journalUsage(existing);
  if (usage.count + 1 > limits.count || usage.bytes + capture.image.size > limits.bytes) {
    throw new JournalError("full", "Journal is full. Export or delete photos before saving more.");
  }
}
/** Revalidate legacy discoveries for display. Stored IDs and exported bytes remain intact. */
export function journalSightings(captures: readonly JournalCapture[], animals: readonly JournalAnimal[]) {
  const habitats = new Map(animals.map(a => [a.id, a.regionIds]));
  return captures.map(c => ({
    ...c, animalIds: c.animalIds.filter(id => habitats.get(id)?.includes(c.regionId)),
  }));
}
export function discoveryProgress(captures: readonly JournalCapture[], animals: readonly JournalAnimal[], regions: readonly JournalRegion[]) {
  const known = new Set(animals.map(a => a.id));
  const photographed = new Set(journalSightings(captures, animals).flatMap(c => c.animalIds));
  return {
    discovered: photographed.size, total: known.size,
    regions: regions.map(region => {
      const eligible = new Set(animals.filter(a => a.regionIds.includes(region.id)).map(a => a.id));
      const found = new Set(captures.filter(c => c.regionId === region.id).flatMap(c => c.animalIds).filter(id => eligible.has(id)));
      return { ...region, discovered: found.size, total: eligible.size };
    }),
  };
}
export interface JournalFilter { regionId?: string; animalId?: string; repeatOnly?: boolean }
export function filterCaptures(captures: readonly JournalCapture[], filter: JournalFilter) {
  const counts = new Map<string, number>();
  for (const c of captures) for (const id of new Set(c.animalIds)) counts.set(id, (counts.get(id) ?? 0) + 1);
  return captures.filter(c =>
    (!filter.regionId || c.regionId === filter.regionId) &&
    (!filter.animalId || c.animalIds.includes(filter.animalId)) &&
    (!filter.repeatOnly || c.animalIds.some(id => (!filter.animalId || id === filter.animalId) && (counts.get(id) ?? 0) > 1))
  ).sort((a,b) => b.capturedAt - a.capturedAt || a.id.localeCompare(b.id));
}
export async function journalExport(captures: readonly JournalCapture[]): Promise<Blob> {
  const records = [];
  for (const c of captures) {
    const bytes = new Uint8Array(await c.image.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    records.push({ id: c.id, capturedAt: c.capturedAt, regionId: c.regionId, animalIds: c.animalIds,
      image: { mime: c.image.type, base64: btoa(binary) } });
  }
  return new Blob([JSON.stringify({ format: "wildlens-journal", version: 1, captures: records })], { type: "application/json" });
}
export class VisitorJournal {
  constructor(private readonly name = JOURNAL_DB, private readonly limits = JOURNAL_LIMITS) {}
  private open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      let req: IDBOpenDBRequest;
      try {
        req = indexedDB.open(this.name, JOURNAL_VERSION);
      } catch {
        // Sandboxed or privacy-restricted browsers can throw on property access.
        reject(new JournalError("unavailable", "Local photo storage is unavailable."));
        return;
      }
      let blocked = false;
      req.onblocked = () => { blocked = true; reject(new JournalError("unavailable", "Close other island tabs and retry.")); };
      req.onerror = () => reject(req.error);
      req.onupgradeneeded = () => {
        const db = req.result;
        // v1: capture records keyed by capture ID. v2 adds non-destructive indexes.
        const store = db.objectStoreNames.contains(STORE) ? req.transaction!.objectStore(STORE) : db.createObjectStore(STORE, { keyPath: "id" });
        if (!store.indexNames.contains("capturedAt")) store.createIndex("capturedAt", "capturedAt");
        if (!store.indexNames.contains("regionId")) store.createIndex("regionId", "regionId");
        if (!store.indexNames.contains("animalIds")) store.createIndex("animalIds", "animalIds", { multiEntry: true });
      };
      req.onsuccess = () => {
        const db = req.result;
        if (blocked) { db.close(); return; }
        db.onversionchange = () => db.close();
        resolve(db);
      };
    });
  }
  private async transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore, set: (value: T) => void, fail: (error: unknown) => void) => void): Promise<T> {
    const db = await this.open();
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        let result: T;
        let failure: unknown;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(failure ?? tx.error ?? new Error("Journal transaction aborted."));
        const fail = (error: unknown) => { failure = error; tx.abort(); };
        try { run(tx.objectStore(STORE), value => { result = value; }, fail); }
        catch (error) { fail(error); }
      });
    } finally { db.close(); }
  }
  list(): Promise<JournalCapture[]> {
    return this.transaction("readonly", (store, set) => {
      const req = store.getAll();
      req.onsuccess = () => set(filterCaptures(req.result as JournalCapture[], {}));
    });
  }
  async save(input: JournalCapture): Promise<void> {
    const capture = normalizeCapture(input, this.limits);
    // The capacity check and add share a single read-write transaction, including across tabs.
    return this.transaction("readwrite", (store, set, fail) => {
      const req = store.getAll();
      req.onsuccess = () => {
        try {
          checkCapacity(req.result as JournalCapture[], capture, this.limits);
          store.add(capture);
          set(undefined);
        } catch (error) { fail(error); }
      };
    });
  }
  remove(id: string): Promise<void> {
    return this.transaction("readwrite", (store, set) => { store.delete(id); set(undefined); });
  }
  clear(): Promise<void> {
    return this.transaction("readwrite", (store, set) => { store.clear(); set(undefined); });
  }
  async export(): Promise<Blob> { return journalExport(await this.list()); }
}
