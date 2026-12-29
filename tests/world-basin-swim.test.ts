import assert from "node:assert/strict";
import test from "node:test";
import {RIDE_RAMPS,stepSwim,type Travel} from "../lib/world/activities";
import {biomeAt} from "../lib/world/biomes";
import {CLIFF_BUNKERS,bunkerAtDoor} from "../lib/world/cliffBunkers";
import {desertTrackClearance,desertBypassClearance} from "../lib/world/desertTrack";
import {discGolfCourseClearance,discGolfOpeningClearance} from "../lib/world/discGolf";
import {joshuaTreeSites,joshuaHabitat} from "../lib/world/joshuaTrees";
import {bankEdgeOpacity,isSnowBank,snowBankSurface} from "../lib/world/snowBank";
import {distance,terrainHeight} from "../lib/world/model";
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

test("all five bank skirts disappear at the terrain seam and retain a solid crest",()=>{
  const banks=RIDE_RAMPS.filter(isSnowBank);
  assert.equal(banks.length,5);
  for(const ramp of banks){
    const opacity=(x:number,z:number)=>{
      const y=snowBankSurface(ramp,{x,z})??terrainHeight(x,z);
      return bankEdgeOpacity((y-terrainHeight(x,z))/1.05);
    };
    const {x,z}=ramp.point;
    assert.equal(opacity(x,z),1);
    for(let i=0;i<=36;i++){
      const a=z-5+9*i/36,b=x-2.5+5*i/36;
      for(const edge of [opacity(x-2.5,a),opacity(x+2.5,a),opacity(b,z-5),opacity(b,z+4)])
        assert.ok(edge<1e-8);
    }
  }
});
