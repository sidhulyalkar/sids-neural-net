import assert from "node:assert/strict";
import test from "node:test";
import {getFrontierColdSnapshotFeed,getFrontierArchivedSnapshotFeed} from "../lib/frontier/snapshotFeed";
import snapshot from "../content/frontier/latest.json";
test("expired current edition remains empty while explicitly archived fallback retains original timestamps",()=>{
 const at=Date.parse(snapshot.generatedAt),now=at+16*86400000;
 const current=getFrontierColdSnapshotFeed(now),archived=getFrontierArchivedSnapshotFeed(now);
 assert.equal(current.items.length,0);
 assert.ok(archived.items.length>2);
 assert.equal(archived.generatedAt,snapshot.generatedAt);
 assert.ok(archived.items.every(item=>Date.parse(item.publishedAt)<=at+12*3600000));
 assert.equal(getFrontierArchivedSnapshotFeed(at+61*86400000).items.length,0);
});
