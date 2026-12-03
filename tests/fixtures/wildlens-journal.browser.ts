import { VisitorJournal, JOURNAL_VERSION, type JournalCapture } from "../../lib/world/wildlens/visitorJournal";

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function deleteDb(name: string): Promise<void> {
  return new Promise((resolve,reject) => {
    const req = indexedDB.deleteDatabase(name);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error("Fixture database remained open"));
  });
}
function seedV1(name: string, capture: JournalCapture): Promise<void> {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open(name,1);
    req.onupgradeneeded = () => req.result.createObjectStore("captures",{keyPath:"id"}).add(capture);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => { req.result.close(); resolve(); };
  });
}
function version(name: string): Promise<number> {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open(name);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => { const value = req.result.version; req.result.close(); resolve(value); };
  });
}
/** Run in a real browser (not a Node mock). Uses a disposable database only. */
export async function runJournalBrowserFixtures(): Promise<string[]> {
  const name = "wildlens-fixture-" + crypto.randomUUID();
  const image = new Blob([new Uint8Array([137,80,78,71])], {type:"image/png"});
  const shot = (id: string): JournalCapture => ({ id, capturedAt: 100, regionId:"reef", animalIds:["ray"], image });
  const result: string[] = [];
  try {
    await seedV1(name,shot("first"));
    const journal = new VisitorJournal(name,{count:2,bytes:8,imageBytes:4});
    let saved = await journal.list();
    check(await version(name) === JOURNAL_VERSION && saved.length === 1 && saved[0].id === "first","migration lost capture");
    check(saved[0].image instanceof Blob && saved[0].image.type === image.type && saved[0].image.size === 4,"migration lost Blob");
    result.push("v1 migration preserves Blob and ID");
    const another = new VisitorJournal(name,{count:2,bytes:8,imageBytes:4});
    const writes = await Promise.allSettled([journal.save(shot("repeat")),another.save(shot("overflow"))]);
    check(writes.filter(r=>r.status==="fulfilled").length === 1,"concurrent writers exceeded limit");
    const rejection = writes.find(r=>r.status==="rejected");
    check(rejection?.status==="rejected" && rejection.reason.code==="full","missing quota error");
    saved = await another.list();
    check(saved.length === 2 && saved.every(c=>c.animalIds[0]==="ray"),"repeat capture did not survive reopen");
    result.push("atomic cross-connection capacity and repeat persistence");
    const duplicate = await Promise.allSettled([journal.save(shot("first"))]);
    check(duplicate[0].status==="rejected" && duplicate[0].reason.code==="duplicate","duplicate not rejected");
    const exported = JSON.parse(await (await journal.export()).text());
    check(exported.captures.length===2 && atob(exported.captures[0].image.base64).charCodeAt(0)===137,"export lost image bytes");
    result.push("duplicate rejection and export");
    await journal.remove("first");
    check((await another.list()).length===1,"deletion did not persist");
    await journal.save(shot("replacement"));
    check((await another.list()).length===2,"deletion did not free capacity");
    await another.clear();
    check((await journal.list()).length===0,"clear did not persist");
    result.push("deletion, reclaimed capacity and clear");
    return result;
  } finally { await deleteDb(name); }
}
