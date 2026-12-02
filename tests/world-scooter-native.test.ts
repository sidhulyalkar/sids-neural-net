import {test} from "node:test";
import assert from "node:assert/strict";
import {canOwnScooter,NativeScooter,scooterHandoff,type ScooterOwnership} from "../lib/world/scooter/native";
import {GROVE_HALFPIPE} from "../lib/world/groveHalfpipe";
const free:ScooterOwnership={requested:true,entered:true,paused:false,dry:true,surface:true,free:true,airborne:false};
test("native ownership requires explicit selection, dry land, free session and grounded entry",()=>{
 assert.equal(canOwnScooter(free),true);
 for(const key of ["requested","entered","dry","surface","free"] as const)assert.equal(canOwnScooter({...free,[key]:false}),false);
 assert.equal(canOwnScooter({...free,paused:true}),false);
 assert.equal(canOwnScooter({...free,airborne:true}),false);
 assert.equal(canOwnScooter({...free,airborne:true},true),true);
});
test("native ride preserves mount location and heading, cancels buffered action",()=>{
 const p=GROVE_HALFPIPE.center;
 const ride=new NativeScooter(p,{x:1,z:0},[]);
 assert.equal(ride.simulation.state.x,p.x);assert.equal(ride.simulation.state.z,p.z);
 assert.equal(ride.simulation.state.yaw,Math.PI/2);
 ride.queueHop();ride.cancelInput();const next=ride.step(.05,{kick:true});
 assert.equal(next.phase,"ground");assert.ok(next.x>=p.x);
});

test("native airborne handoff retains world velocity and does not turn with trick orientation",()=>{
 const p=GROVE_HALFPIPE.center;
 const ride=new NativeScooter(p,{x:1,z:0},[]);
 const s={...ride.simulation.state,phase:"air" as const,yaw:0,vx:3,vz:4,vy:-2};
 const handoff=scooterHandoff(s);
 assert.equal(handoff.airborne,true);assert.equal(handoff.speed,5);
 assert.deepEqual(handoff.heading,{x:.6,z:.8});assert.equal(handoff.verticalSpeed,-2);
});
