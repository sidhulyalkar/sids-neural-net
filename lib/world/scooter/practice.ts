import {GROVE_HALFPIPE,HALFPIPE_EDGE,HALFPIPE_LIP} from "../groveHalfpipe";
import {GROVE_SPINE} from "../groveSpine";
import {createIslandScooterCourse} from "./islandCourse";
import {LAB_COURSE} from "./course";
import type {Course} from "./geometry";
export type PracticeId="lab"|"halfpipe"|"spine";
export type Practice={id:PracticeId;name:string;course:Course;spawn:{x:number;z:number;yaw:number};size:number;description:string};
export function createPractice(id:PracticeId):Practice{
 if(id==="halfpipe")return {id,name:"Grove halfpipe",course:createIslandScooterCourse(GROVE_HALFPIPE.center,{limit:14,coping:true}),spawn:{x:0,z:0,yaw:Math.PI/2},size:28,description:"Ride the expanded waterfront halfpipe and its landward access ramp. Hold Grind while descending sideways onto the metal coping; hop and rotate back to your travel direction to exit."};
 if(id==="spine")return {id,name:"Grove spine",course:createIslandScooterCourse(GROVE_SPINE.center,{limit:7}),spawn:{x:0,z:-4,yaw:0},size:14,description:"Traverse the existing timber spine's rising transition and crest. Rail capture is not enabled here."};
 return {id,name:"Practice park",course:LAB_COURSE,spawn:{x:0,z:-4,yaw:0},size:18,description:"Flat, low and sloped rails, plus curved banks. Practice tricks and grind combinations."};
}
export const practiceIds:readonly PracticeId[]=["lab","halfpipe","spine"];
export const halfpipeVisual={edge:HALFPIPE_EDGE,lip:HALFPIPE_LIP,width:GROVE_HALFPIPE.halfWidth};
