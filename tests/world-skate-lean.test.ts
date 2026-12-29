import test from "node:test";
import assert from "node:assert/strict";
import {advanceSkateLean} from "../lib/world/skateDynamics";
const turn=(hz:number,rate:number)=>{
 let lean=0;
 for(let i=0;i<hz;i++)lean=advanceSkateLean(lean,9,rate/hz,1/hz);
 return lean;
};
test("equal carving rate gives equal visual lean at 30, 60 and 120 Hz",()=>{
 for(const rate of [-2,-.4,.4,2]){
  assert.ok(Math.abs(turn(30,rate)-turn(120,rate))<1e-10);
  assert.ok(Math.abs(turn(60,rate)-turn(120,rate))<1e-10);
 }
});
test("bank eases back to neutral without overshoot and ignores invalid time",()=>{
 const start=turn(60,2);
 const next=advanceSkateLean(start,9,0,1/60);
 assert.ok(next>0&&next<start);
 assert.equal(advanceSkateLean(start,9,1,NaN),start);
 assert.ok(Math.abs(turn(30,100))<=.19);
});
