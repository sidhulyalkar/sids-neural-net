import assert from "node:assert/strict";
import test from "node:test";
import { checkCapacity, discoveryProgress, filterCaptures, journalExport, journalUsage, journalSightings,
  normalizeCapture, type JournalCapture } from "../lib/world/wildlens/visitorJournal";
const shot = (id: string, animalIds: string[], regionId = "reef", capturedAt = 100): JournalCapture =>
  ({ id, animalIds, regionId, capturedAt, image: new Blob([new Uint8Array([137,80,78,71])], { type: "image/png" }) });
const captures = [shot("a", ["ray","seal","ray"]), shot("b", ["ray"], "reef", 200), shot("c", ["frog"], "forest"), shot("d", ["unknown"], "reef")];
const animals = [{id:"ray",name:"Ray",regionIds:["reef"]},{id:"seal",name:"Seal",regionIds:["reef"]},{id:"frog",name:"Frog",regionIds:["forest"]},{id:"bird",name:"Bird",regionIds:["forest"]}];
const regions = [{id:"reef",name:"Reef"},{id:"forest",name:"Forest"}];
test("normalization deduplicates stable animal IDs without changing the image", () => {
  const clean = normalizeCapture(captures[0]);
  assert.deepEqual(clean.animalIds, ["ray","seal"]);
  assert.equal(clean.image, captures[0].image);
  assert.throws(() => normalizeCapture({...clean, id:""}), {code:"invalid"});
  assert.throws(() => normalizeCapture({...clean, image:new Blob(["x"],{type:"text/plain"})}), {code:"invalid"});
  assert.throws(() => normalizeCapture(clean,{count:2,bytes:20,imageBytes:3}), {code:"full"});
});
test("repeat shots and unknown IDs do not inflate known discovery progress", () => {
  const p = discoveryProgress(captures, animals, regions);
  assert.equal(p.discovered, 3); assert.equal(p.total, 4);
  assert.deepEqual(p.regions.map(r => [r.discovered,r.total]), [[2,2],[1,2]]);
  assert.equal(discoveryProgress([shot("x",["ray"],"forest")],animals,regions).regions[1].discovered,0);
  assert.equal(discoveryProgress(captures.filter(c => c.id !== "a"),animals,regions).discovered,2);
});
test("filters compose and order newest first without mutating input", () => {
  assert.deepEqual(filterCaptures(captures,{regionId:"reef",repeatOnly:true}).map(c=>c.id),["b","a"]);
  assert.deepEqual(filterCaptures(captures,{animalId:"seal",repeatOnly:true}),[]);
  assert.deepEqual(filterCaptures(captures,{animalId:"frog",regionId:"reef"}),[]);
  assert.deepEqual(captures.map(c=>c.id),["a","b","c","d"]);
});
test("capacity is bounded by bytes and count, with duplicate IDs rejected", () => {
  assert.deepEqual(journalUsage(captures),{count:4,bytes:16});
  const limits = {count:5,bytes:20,imageBytes:4};
  assert.doesNotThrow(()=>checkCapacity(captures,shot("e",["ray"]),limits));
  assert.throws(()=>checkCapacity(captures,shot("a",["ray"]),limits),{code:"duplicate"});
  assert.throws(()=>checkCapacity(captures,shot("e",[]),{...limits,count:4}),{code:"full"});
  assert.throws(()=>checkCapacity(captures,shot("e",[]),{...limits,bytes:19}),{code:"full"});
});
test("export includes original photo bytes, stable IDs and a format version", async () => {
  const data = JSON.parse(await (await journalExport(captures)).text());
  assert.equal(data.format,"wildlens-journal"); assert.equal(data.version,1);
  assert.equal(data.captures.length,4);
  assert.deepEqual(data.captures[0].animalIds,["ray","seal","ray"]);
  assert.deepEqual([...Buffer.from(data.captures[0].image.base64,"base64")],[137,80,78,71]);
  assert.equal(data.captures[0].image.mime,"image/png");
});

test('legacy cross-habitat IDs do not unlock the guide or change the original photo', async () => {
  const legacy = shot('legacy', ['frog','unknown'], 'reef');
  const mixed = shot('mixed', ['frog','ray'], 'reef');
  assert.equal(discoveryProgress([legacy],animals,regions).discovered,0);
  const display = journalSightings([legacy,mixed], animals);
  assert.deepEqual(display.map(c=>c.animalIds),[[],['ray']]);
  assert.equal(display[0].image, legacy.image);
  const exported = JSON.parse(await (await journalExport([legacy])).text());
  assert.deepEqual(exported.captures[0].animalIds,['frog','unknown']);
});

test('privacy-restricted storage fails closed for reads and writes', async () => {
  const { VisitorJournal } = await import('../lib/world/wildlens/visitorJournal');
  const original = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
  try {
    Object.defineProperty(globalThis, 'indexedDB', {configurable:true, get() { throw new DOMException('Denied','SecurityError'); }});
    const journal = new VisitorJournal();
    await assert.rejects(journal.list(), {code:'unavailable'});
    await assert.rejects(journal.save(shot('blocked',['ray'])), {code:'unavailable'});
  } finally {
    if (original) Object.defineProperty(globalThis, 'indexedDB', original);
    else Reflect.deleteProperty(globalThis, 'indexedDB');
  }
});
