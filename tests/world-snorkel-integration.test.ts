import assert from "node:assert/strict";
import test from "node:test";
import {stepSwim,type Travel} from "../lib/world/activities";
import {isWater,maxDiveDepth,SEA_SURFACE,regionLanding} from "../lib/world/model";
import {reefCanyonConstrainSwim,REEF_CANYON_ROCKS} from "../lib/world/reefCanyon";
import {worldKeyTargetAcceptable,shouldClearSwimDestination}
  from "../lib/world/worldInput";
import {southCoastEntry} from "../lib/world/southCoastAccess";

function swimFor(start:Travel,input:{x:number;z:number},seconds:number,
  destination?:{x:number;z:number}|null):Travel{
  let t=start;
  for(let i=0;i<Math.round(seconds*60);i++)
    t=stepSwim(t,input,1/60,destination);
  return t;
}

test("coast water entry: swim offshore, dive depth available, return",()=>{
  const entry={x:-55,z:10};
  assert.ok(isWater(entry));
  const offshore=swimFor({point:entry,speed:0,heading:{x:-1,z:0}},
    {x:-1,z:0},2);
  assert.ok(offshore.point.x<entry.x-2,"W swim must move offshore");
  assert.ok(isWater(offshore.point));
  assert.ok(maxDiveDepth(offshore.point)>1,"dive depth available");
  assert.ok(SEA_SURFACE-maxDiveDepth(offshore.point)<SEA_SURFACE);
  const back=swimFor(offshore,{x:1,z:0},2);
  assert.ok(back.point.x>offshore.point.x+2,"swim back toward shore moves");
});

test("south-shore entry lands in swimmable water and moves",()=>{
  const arrival=regionLanding("south-shore");
  assert.ok(isWater(arrival));
  const moved=swimFor({point:arrival,speed:0,heading:{x:0,z:-1}},
    {x:0,z:-1},1.5);
  assert.ok(moved.point.z<arrival.z-1);
  const entry=southCoastEntry({x:arrival.x,z:-95.95},{x:0,z:-1},true,true);
  if(entry)assert.ok(isWater(entry));
});

test("focus guard: body/host focus keeps movement keys alive",()=>{
  const base={isCanvas:false,isBody:false,insideHost:false,
    isEditable:false,isButton:false};
  assert.ok(worldKeyTargetAcceptable({...base,isCanvas:true},"w"));
  assert.ok(worldKeyTargetAcceptable({...base,isBody:true},"w"));
  assert.ok(worldKeyTargetAcceptable({...base,isBody:true},"ArrowUp"));
  assert.ok(worldKeyTargetAcceptable({...base,insideHost:true},"a"));
  assert.ok(worldKeyTargetAcceptable(
    {...base,insideHost:true,isButton:true},"d"));
  assert.ok(!worldKeyTargetAcceptable(
    {...base,insideHost:true,isEditable:true},"w"));
  assert.ok(!worldKeyTargetAcceptable(
    {...base,insideHost:true,isButton:true}," "));
  assert.ok(!worldKeyTargetAcceptable(
    {...base,insideHost:true,isButton:true},"Enter"));
  assert.ok(!worldKeyTargetAcceptable(base,"w"));
});

test("blocked swim destination is cleared, reachable one is kept",()=>{
  assert.ok(shouldClearSwimDestination({hasDestination:true,
    blocked:true,divingExitBlocked:false}));
  assert.ok(shouldClearSwimDestination({hasDestination:true,
    blocked:false,divingExitBlocked:true}));
  assert.ok(!shouldClearSwimDestination({hasDestination:true,
    blocked:false,divingExitBlocked:false}));
  assert.ok(!shouldClearSwimDestination({hasDestination:false,
    blocked:true,divingExitBlocked:true}));
});

test("reef rock overlap: every heading escapes instead of trapping",()=>{
  const rock=REEF_CANYON_ROCKS[0];
  const inside={...rock.point};
  const y=rock.floorY+.5;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,-.7]]){
    const out=reefCanyonConstrainSwim(inside,
      {x:inside.x+dx*.2,z:inside.z+dz*.2},y);
    const clearance=Math.hypot(out.x-rock.point.x,out.z-rock.point.z);
    assert.ok(clearance>=rock.radius+.45-.01,
      `heading ${dx},${dz} still inside rock: ${clearance}`);
  }
});
