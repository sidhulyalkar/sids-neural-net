import {test} from "node:test";
import assert from "node:assert/strict";
import {canOwnScooter,NativeScooter,scooterHandoff,scooterWorldPosition,type ScooterOwnership} from "../lib/world/scooter/native";
import {GROVE_HALFPIPE} from "../lib/world/groveHalfpipe";
import {NATIVE_SCOOTER_WORLD_SCALE as SCALE} from "../lib/world/scooter/geometry";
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
 const start=scooterWorldPosition(ride.simulation.state);
 assert.ok(Math.abs(start.x-p.x)<1e-9);assert.ok(Math.abs(start.z-p.z)<1e-9);
 assert.equal(ride.simulation.state.yaw,Math.PI/2);
 ride.queueHop();ride.cancelInput();const next=ride.step(.05,{kick:true});
 assert.equal(next.phase,"ground");assert.ok(scooterWorldPosition(next).x>=p.x-1e-9);
});

test("native airborne handoff retains world velocity and does not turn with trick orientation",()=>{
 const p=GROVE_HALFPIPE.center;
 const ride=new NativeScooter(p,{x:1,z:0},[]);
 const s={...ride.simulation.state,phase:"air" as const,yaw:0,vx:3,vz:4,vy:-2};
 const handoff=scooterHandoff(s);
 assert.equal(handoff.airborne,true);assert.equal(handoff.speed,5);
 assert.deepEqual(handoff.heading,{x:.6,z:.8});assert.equal(handoff.verticalSpeed,-2);
});

test("native scale preserves world surface and converts motion without scaling metric HUD",()=>{
 const p=GROVE_HALFPIPE.center,ride=new NativeScooter(p,{x:1,z:0},[]);
 assert.equal(ride.simulation.course.height(p.x/SCALE,p.z/SCALE)*SCALE,GROVE_HALFPIPE.baseY);
 const s={...ride.simulation.state,phase:"air" as const,vx:3,vz:4,vy:-2};
 assert.equal(scooterHandoff(s).speed,5);
 const world=scooterHandoff(s,SCALE);
 assert.equal(world.speed,5*SCALE);assert.equal(world.verticalSpeed,-2*SCALE);assert.deepEqual(world.heading,{x:.6,z:.8});
});

test("native coping handoff follows rail tangent instead of perpendicular deck yaw",()=>{
 const p=GROVE_HALFPIPE.center,ride=new NativeScooter(p,{x:1,z:0},[]),rail=ride.simulation.course.rails[1];
 const s={...ride.simulation.state,phase:"grind" as const,rail,railDir:-1,yaw:Math.PI/2,speed:3};
 assert.deepEqual(scooterHandoff(s).heading,{x:-0,z:-1});
});
