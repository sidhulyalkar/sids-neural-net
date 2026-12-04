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
    const byteBound = new VisitorJournal(name,{count:10,bytes:5,imageBytes:4});
    await byteBound.save(shot("byte-first"));
    const overflow = await Promise.allSettled([byteBound.save(shot("byte-overflow"))]);
    check(overflow[0].status==="rejected" && overflow[0].reason.code==="full","aggregate byte budget not enforced");
    const large = {...shot("too-large"),image:new Blob([new Uint8Array(5)],{type:"image/png"})};
    const tooLarge = await Promise.allSettled([byteBound.save(large)]);
    check(tooLarge[0].status==="rejected" && tooLarge[0].reason.code==="full","individual byte budget not enforced");
    check((await byteBound.list()).length===1,"failed writes changed storage");
    result.push("aggregate and individual byte limits are independent and atomic");
    const db = await new Promise<IDBDatabase>((resolve,reject)=>{
      const req=indexedDB.open(name);
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    try {
      const store=db.transaction("captures","readonly").objectStore("captures");
      check(["capturedAt","regionId","animalIds"].every(key=>store.indexNames.contains(key)),"migration indexes missing");
      const index=store.index("animalIds");
      check(index.multiEntry,"animalIds index must be multi-entry");
      const matches=await new Promise<JournalCapture[]>((resolve,reject)=>{
        const req=index.getAll("ray");
        req.onsuccess=()=>resolve(req.result as JournalCapture[]);
        req.onerror=()=>reject(req.error);
      });
      check(matches.length===1 && matches[0].id==="byte-first","migrated index lookup incorrect");
    } finally { db.close(); }
    result.push("migrated indexes support animal lookup");
    const invalid = await Promise.allSettled([byteBound.save({...shot("invalid"),animalIds:[""]})]);
    check(invalid[0].status==="rejected" && invalid[0].reason.code==="invalid","invalid ID not rejected");
    const retained=await new VisitorJournal(name,{count:10,bytes:5,imageBytes:4}).list();
    check(retained.length===1 && retained[0].id==="byte-first","invalid write changed persistent data");
    check(new Uint8Array(await retained[0].image.arrayBuffer()).join(",")==="137,80,78,71","persistent bytes differ");
    result.push("invalid writes preserve committed image bytes across reopen");
    return result;
  } finally { await deleteDb(name); }
}
