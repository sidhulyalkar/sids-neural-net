import assert from "node:assert/strict";
import test from "node:test";
import {RIDE_RAMPS,stepSwim,type Travel} from "../lib/world/activities";
import {biomeAt} from "../lib/world/biomes";
import {CLIFF_BUNKERS,bunkerAtDoor} from "../lib/world/cliffBunkers";
import {desertTrackClearance,desertBypassClearance} from "../lib/world/desertTrack";
import {discGolfCourseClearance,discGolfOpeningClearance} from "../lib/world/discGolf";
import {joshuaTreeSites,joshuaHabitat} from "../lib/world/joshuaTrees";
import {refineRideTerrain,rideTerrainHeight} from "../lib/world/rideTerrain";
import {isSnowBank,snowBankSurface} from "../lib/world/snowBank";
import {distance,terrainHeight,WORLD_BOUNDS} from "../lib/world/model";
import {resolveBikeTerrainSightline,terrainSightlineClear} from "../lib/world/terrainCameraSightline";
import {diveOrbit,oceanOpacity,SOUTH_PEAK_Z} from "../lib/world/swimView";
import {REGIONS,isWater,seaFloorHeight,SEA_SURFACE,SOUTH_CHANNEL_MIN_Z} from "../lib/world/model";
import {advanceSwimDepth,swimStepBlocked} from "../lib/world/swimDepth";

test("course stands stay below granite and outside ride, bypass and disc lanes",()=>{
  const sites=joshuaTreeSites();
  assert.ok(sites.length>=15);
  for(const p of sites){
    const b=biomeAt(p);
    assert.equal(b.weights.alpine,0);
    assert.equal(b.weights["cold-beach"],0);
    assert.ok(b.slope<.65 && b.elevation<10);
    assert.ok(!desertTrackClearance(p)&&!desertBypassClearance(p));
    assert.ok(!discGolfCourseClearance(p,.25)&&!discGolfOpeningClearance(p,.25));
  }
  for(const p of [{x:19.64,z:-56.37},{x:20.31,z:-51.44},
    {x:20.98,z:-46.51},{x:21.65,z:-41.58}])
    assert.equal(joshuaHabitat(biomeAt(p)),false);
});

test("holding toward the pier advances ascent even with no horizontal motion",()=>{
  for(const hz of [10,30,60,144,240]){
    let depth=4,target=7;
    for(let i=0;i<2*hz;i++){
      const next=advanceSwimDepth(depth,target,8,true,1/hz);
      assert.ok(next.depth<=depth);
      depth=next.depth;
      target=next.target;
      if(next.surfaced)break;
    }
    assert.equal(depth,0);
  }
  assert.equal(advanceSwimDepth(7,8,1.2,false,.01).depth,1.2);
  assert.equal(advanceSwimDepth(1,1,.3,false,.01).surfaced,true);
  assert.equal(advanceSwimDepth(2,3,4,false,-.1).depth,2);
});

test("offshore acceleration survives small first steps and stops on obstruction",()=>{
  for(const hz of [10,60,144,240]){
    let t:Travel={point:{x:-55,z:10},speed:0,heading:{x:-1,z:0}};
    for(let i=0;i<hz;i++){
      const next=stepSwim(t,t.heading,1/hz);
      const d=distance(t.point,next.point);
      assert.ok(!swimStepBlocked(d,d));
      assert.ok(swimStepBlocked(d,0));
      t=next;
    }
    assert.ok(t.point.x< -57);
  }
});

test("vine exit remains reachable at both doorway jambs",()=>{
  for(const b of CLIFF_BUNKERS)for(const side of [-1,1]){
    const p={x:b.room.x0+.36,z:b.z+side*1.27};
    assert.ok(bunkerAtDoor(b,p));
    assert.ok(!bunkerAtDoor(b,{...p,z:b.z+side*2}));
  }
});

test("banks use the same terrain for walking, bike tires and ski contact",()=>{
  const banks=RIDE_RAMPS.filter(isSnowBank);
  assert.equal(banks.length,5);
  for(const ramp of banks){
    for(let i=0;i<=36;i++)for(let j=0;j<=20;j++){
      const x=ramp.point.x-2.5+j/4,z=ramp.point.z-5+i/4;
      assert.equal(rideTerrainHeight(x,z),snowBankSurface(ramp,{x,z})??terrainHeight(x,z));
    }
  }
});

test("local ride refinement preserves winding, coverage, and shared edges",()=>{
  const {minX,maxX,minZ,maxZ}=WORLD_BOUNDS;
  const vertices:number[]=[],faces:number[]=[];
  for(let j=0;j<=132;j++)for(let i=0;i<=142;i++){
    vertices.push(minX+i*(maxX-minX)/142,0,minZ+j*(maxZ-minZ)/132);
    const a=j*143+i,b=a+143;
    if(i<142&&j<132)faces.push(a,b,a+1,b,b+1,a+1);
  }
  const {xyz,indices}=refineRideTerrain(vertices,faces);
  assert.ok(xyz.length>vertices.length&&xyz.length<30000*3);
  const edges=new Map<number,number>();
  let area=0,maxError=0;
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    const x=xyz[3*a],z=xyz[3*a+2];
    const bx=xyz[3*b],bz=xyz[3*b+2],cx=xyz[3*c],cz=xyz[3*c+2];
    const twice=(bz-z)*(cx-x)-(bx-x)*(cz-z);
    assert.ok(twice>0);
    area+=twice/2;
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      const key=Math.min(u,v)*30000+Math.max(u,v);
      edges.set(key,(edges.get(key)??0)+1);
    }
    const mx=(x+bx+cx)/3,mz=(z+bz+cz)/3;
    if(Math.abs(mx+2)<1.6&&Math.abs(mz+51)<4.5){
      const surface=(rideTerrainHeight(x,z)+rideTerrainHeight(bx,bz)+rideTerrainHeight(cx,cz))/3;
      maxError=Math.max(maxError,Math.abs(surface-rideTerrainHeight(mx,mz)));
    }
  }
  assert.ok(maxError<.15,`Big Air interpolation error ${maxError}`);
  assert.ok(Math.abs(area-(maxX-minX)*(maxZ-minZ))<1e-6);
  let border=0;
  for(const count of edges.values()){
    if(count===1)border++;
    else assert.equal(count,2);
  }
  assert.equal(border,2*(142+132));
});

test("dive camera clears four coasts without losing its follow distance",()=>{
  for(const p of [{x:-37,z:10},{x:64,z:15},{x:7,z:-110},{x:7,z:-165},
    {x:0,z:90},{x:-67,z:-65.2}]){
    assert.ok(isWater(p));
    for(let i=0;i<36;i++){
      const angle=i*Math.PI/18;
      const desired={x:p.x+11*Math.cos(angle),z:p.z+11*Math.sin(angle)};
      const lens=diveOrbit(p,desired);
      assert.ok(isWater(lens)&&lens.z>=SOUTH_CHANNEL_MIN_Z);
      assert.ok(Math.abs(distance(p,lens)-11)<1e-6);
      assert.ok(seaFloorHeight(lens.x,lens.z)<=SEA_SURFACE-1.8);
    }
  }
  assert.ok(SOUTH_PEAK_Z+27+14<SOUTH_CHANNEL_MIN_Z);
  assert.equal(oceanOpacity(true,false,false),.48);
  assert.equal(oceanOpacity(false,true,false),.58);
  assert.equal(oceanOpacity(false,false,true),.76*.48);
});

test("the classic descent stays in sight over the crest and first kicker",()=>{
  for(let z=-54;z<=-40;z+=.25){
    const focus={x:8,y:rideTerrainHeight(8,z)+.68,z};
    const lens={x:8,y:Math.max(focus.y+5,rideTerrainHeight(8,z-11)+3.5),z:z-11};
    const shot=resolveBikeTerrainSightline(lens,focus,rideTerrainHeight);
    assert.ok(shot.clear&&terrainSightlineClear(shot.point,focus,rideTerrainHeight));
  }
});

test("offshore landmark bases rest below the waterline on the local seabed",()=>{
  const wet=REGIONS.filter(r=>isWater(r.point));
  assert.ok(wet.some(r=>r.id==="south-shore")&&wet.some(r=>r.id==="canyon"));
  for(const {point:{x,z}} of wet){
    assert.equal(rideTerrainHeight(x,z),seaFloorHeight(x,z));
    assert.ok(rideTerrainHeight(x,z)+.9<SEA_SURFACE);
  }
});
