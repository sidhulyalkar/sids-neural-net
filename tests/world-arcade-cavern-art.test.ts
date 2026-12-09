import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {ARCADE_CAVE,arcadeCaveFloorHeight,caveHalfWidth} from "../lib/world/model";
import {ARCADE_CAVERN_MURALS,validateArcadeArtManifest} from "../lib/world/arcadeCavernArtManifest";
import {ARCADE_REAR_CAP_Z,caveArtRing,sampleCavernArt,validateCavernMural} from "../lib/world/arcadeCavernSurface";
import {ARCADE_MURAL_ART_ASSETS,validateArcadeMuralAssets}
 from "../lib/world/arcadeCavernAssetManifest";
import {SHASTA_PHOTOS,NATURE_PHOTOS,CAVERN_GAME_ART,CAVERN_GAME_PANEL_ART,CAVERN_PHOTO_ALBUMS,validateCavernPhotoAlbums,archivePhotoPath}
 from "../lib/world/arcadeCavernGalleryContent";

test("Arcade cavern is the games room: game covers, nature photos and Shasta only",()=>{
 assert.deepEqual(validateArcadeArtManifest(ARCADE_CAVERN_MURALS),[]);
 assert.deepEqual(ARCADE_CAVERN_MURALS.map(m=>m.id),[
  "wild-places-scenic-wall","my-games-gallery","shasta-portrait",
 ]);
 assert.deepEqual([...new Set(ARCADE_CAVERN_MURALS.map(m=>m.theme))].sort(),
  ["game-gallery","nature-gallery","shasta"]);
 assert.deepEqual(ARCADE_CAVERN_MURALS.filter(m=>m.surface==="left").map(m=>m.id),["shasta-portrait"],
  "the left wall holds only Shasta's photo, by the entrance");
 assert.equal(ARCADE_CAVERN_MURALS.some(m=>m.surface==="back"),false,
  "the back wall is left to uniRico's description boards");
 const games=ARCADE_CAVERN_MURALS.find(m=>m.theme==="game-gallery")!;
 assert.equal(games.surface,"right");
 assert.deepEqual(games.tags,["UNICORN STAMPEDE","UNIRICO","STRETCHICORN"]);
 assert.deepEqual(validateCavernPhotoAlbums(),[]);
 for(const album of Object.values(CAVERN_PHOTO_ALBUMS)){
  assert.ok(album.images.length>0&&album.images.length<=25,
   "future albums must be nonempty and fit into a single static atlas");
 }
 assert.equal(SHASTA_PHOTOS.length,13);
 assert.equal(NATURE_PHOTOS.length,12);
 assert.equal(CAVERN_GAME_ART.length,3);
 assert.deepEqual(CAVERN_GAME_PANEL_ART.map(g=>g.id),[
  "stretchicorn","unirico","unicorn-stampede",
 ]);
 for(const id of [...SHASTA_PHOTOS,...NATURE_PHOTOS])
  assert.match(archivePhotoPath(id),/^\/visual-archive\/thumbs\/photo-\d{3}-thumb\.webp$/);
 for(const poster of CAVERN_GAME_ART)
  assert.match(poster.src,/^\/world\/arcade-cavern\/games\/[-a-z0-9]+\.(?:svg|png)$/);
 assert.ok(ARCADE_CAVERN_MURALS.every(m=>!validateCavernMural(m)));
});

test("No anime, comedy, fandom or generated mural art ships with the cavern",()=>{
 for(const gone of [
  "public/world/arcade-cavern/anime","public/world/arcade-cavern/sport-anime",
  "public/world/arcade-cavern/comedy","public/world/arcade-cavern/hero",
  "lib/world/arcadeGeneratedMuralConfig.ts","components/world/worldArcadeConceptArt.ts",
 ])assert.equal(existsSync(gone),false,gone+" should be removed");
 const source=readFileSync("components/world/worldArcadeGraffitiGeometry.ts","utf8");
 assert.doesNotMatch(source,/paintAnime|paintComedy|paintSportAnime|paintCeiling|generated-fandom|GENERATED_MURAL/);
 assert.deepEqual(Object.keys(ARCADE_MURAL_ART_ASSETS),["shasta"]);
});

test("Shasta's photo stays clear of Stretchicorn's bay and boards",()=>{
 const m=ARCADE_CAVERN_MURALS.find(x=>x.id==="shasta-portrait")!;
 assert.ok(m.z1< -74.2,"well toward the entrance from the game boards");
 assert.equal(validateCavernMural(m),null);
});
test("Curved graffiti is projected into interior of exact 17-shell ring segments",()=>{
 for(let index=0;index<=16;index++){
  const ring=caveArtRing(index);
  assert.equal(ring.length,7);
  for(const p of ring)assert.ok([p.x,p.y,p.z].every(Number.isFinite));
  const w=caveHalfWidth(ring[0].z);
  assert.ok(Math.abs(ring[0].x-(16-w))<.00001);
  assert.ok(Math.abs(ring[6].x-(16+w))<.00001);
 }
 for(const mural of ARCADE_CAVERN_MURALS){
  for(let i=0;i<=10;i++){
   const t=i/10,z=mural.z0+(mural.z1-mural.z0)*t;
   for(let j=0;j<=8;j++){
    const v=mural.v0+(mural.v1-mural.v0)*j/8;
    const u=mural.surface==="back"&&mural.u0!==undefined&&mural.u1!==undefined
     ?mural.u0+(mural.u1-mural.u0)*t:t;
    const p=sampleCavernArt(mural.surface,z,u,v,.056);
    assert.ok(p, "missing "+mural.id+" "+i+" "+j);
    const a=p!.position,n=p!.normal;
    assert.ok([a.x,a.y,a.z,n.x,n.y,n.z].every(Number.isFinite));
    assert.ok(Math.abs(Math.hypot(n.x,n.y,n.z)-1)<.00001);
    if(mural.surface==="left")assert.ok(n.x>.20);
    if(mural.surface==="right")assert.ok(n.x<-.20);
    if(mural.surface==="back"){
     if(mural.v0<.6)
      assert.ok(a.x<=13.64||a.x>=18.36,
       "rear lower murals must remain at least 0.55m away from the center game panel");
     else assert.ok(a.y>
       arcadeCaveFloorHeight(ARCADE_CAVE.wall)+2.35+2.65/2+.20,
       "rear photo panorama must clear the game selector by 20cm");
    }
   }
  }
 }
});

test("physical cave cap must never obscure back-wall art or rock lining",()=>{
 const stone=sampleCavernArt("back",-63.32,.5,.75,.019)!;
 const paint=sampleCavernArt("back",-63.32,.5,.75,.056)!;
 // From inside the cave, the camera is at smaller Z: paint must have the
 // smallest Z, then stone, then the opaque rear cap at the largest Z.
 assert.ok(paint.position.z<stone.position.z);
 assert.ok(stone.position.z<ARCADE_REAR_CAP_Z-.04,
  "cap is in front of the portrait and hides the whole gallery");
});

test("Floor paint uses underground support, not mountain topography",()=>{
 for(const z of [-78,-75.5,-72,-68,-65.2]){
  for(const u of [.1,.25,.5,.75,.9]){
   const floor=sampleCavernArt("floor",z,u,.35,.056)!;
   assert.ok(Math.abs(floor.position.y-
    (arcadeCaveFloorHeight({x:floor.position.x,z})-.024))<1e-6);
   const ceiling=sampleCavernArt("ceiling",z,u,.35,.056)!;
   assert.ok(ceiling.position.y>floor.position.y+3);
  }
 }
});
test("No invalid, clipping, nonfinite or game-occluding mural descriptors",()=>{
 const first=ARCADE_CAVERN_MURALS[0];
 assert.match(validateCavernMural({...first,id:"",title:""})!,/invalid/);
 assert.match(validateCavernMural({...first,z1:-62})!,/bounds/);
 assert.match(validateCavernMural({...first,z1:-66})!,/sightline/);
 assert.match(validateCavernMural({...first,v1:NaN})!,/nonfinite/);
 const rear={id:"rear-test",theme:"shasta" as const,surface:"back" as const,z0:-63.32,z1:-63.32,u0:0,u1:.31,v0:.12,v1:.6,title:"T",tags:["T"]};
 assert.equal(validateCavernMural(rear),null);
 assert.match(validateCavernMural({...rear,u0:.30,u1:.70})!,/overlap/);
 assert.match(validateCavernMural({...rear,u1:1.2})!,/invalid back patch/);
 assert.match(validateCavernMural({...rear,u0:undefined})!,/invalid back patch/);
 assert.equal(sampleCavernArt("left",-90,.5,.5),null);
 assert.equal(sampleCavernArt("right",-70,.5,.5,-.1),null);
 assert.deepEqual(validateArcadeArtManifest([first,first]),["duplicate "+first.id]);
});

test("Cavern photographs are local, attributed and text-free",()=>{
 assert.deepEqual(validateArcadeMuralAssets(),[]);
 assert.equal(ARCADE_MURAL_ART_ASSETS.shasta!.src,"/visual-archive/web/photo-037.webp");
 assert.equal(ARCADE_MURAL_ART_ASSETS.shasta!.presentation,"shasta-photo-stencil");
 assert.match(ARCADE_MURAL_ART_ASSETS.shasta!.attribution,/photo-037/);
 assert.deepEqual(validateArcadeMuralAssets({
  shasta:{...ARCADE_MURAL_ART_ASSETS.shasta!,attribution:""},
 }),["shasta: missing attribution"]);
 assert.deepEqual(validateArcadeMuralAssets({
  shasta:{...ARCADE_MURAL_ART_ASSETS.shasta!,src:"https://external.test/x.png"},
 }),["shasta: invalid or remote asset path"]);
 for(const file of [
  "components/world/worldArcadePhotoGallery.ts",
  "components/world/worldArcadeShastaStencil.ts",
 ]){
  const source=readFileSync(file,"utf8");
  assert.doesNotMatch(source,/\b(?:fillText|strokeText|paintWord|solidTitle)\s*\(/,
   file+" must never paint titles, labels or slogans over the photo");
 }
 assert.ok(CAVERN_PHOTO_ALBUMS.feature.images.every(p=>p.startsWith("/")));
});
