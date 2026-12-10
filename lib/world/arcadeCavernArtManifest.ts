import {ARCADE_NATURE_MURALS} from "./arcadeMuralsNature";
import {ARCADE_IDENTITY_MURALS} from "./arcadeMuralsIdentity";
import {validateCavernMural,type CavernMural} from "./arcadeCavernSurface";
/** The arcade cavern is the games room: real game covers, Sid's own nature
 * photographs and Shasta. Fan art moved out (Dec 2026): the team crests live
 * in the cliff Locker Room, the lineup flyers in the cliff Listening Room. */
export const ARCADE_CAVERN_MURALS:readonly CavernMural[]=[
 ...ARCADE_NATURE_MURALS,...ARCADE_IDENTITY_MURALS,
];
export function validateArcadeArtManifest(murals:readonly CavernMural[]){
 const ids=new Set<string>(),problems:string[]=[];
 for(const mural of murals){
  if(ids.has(mural.id))problems.push("duplicate "+mural.id);
  ids.add(mural.id);
  const error=validateCavernMural(mural);
  if(error)problems.push(mural.id+": "+error);
 }
 return problems;
}
