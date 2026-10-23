/**
 * MCK-TEMPLE-EYE-001-C
 *
 * Mystic Eye Code Discovery Bridge
 *
 * Bridge:
 *
 * Code Discovery
 *        |
 *        v
 * Reality Observation
 */


import type {
  MysticEyeObservationContract,
} from "./MysticEyeObservationContract";


export interface CodeDiscoveryInput {

  filePath:
    string;


  content:
    string;


  architectureRole?:
    string;

}



function createObservationId(
 input: CodeDiscoveryInput,
): string {

 return (
   "eye-" +
   Buffer
    .from(input.filePath)
    .toString("hex")
    .slice(0,16)
 );

}



function createContentHash(
 content:string,
):string {

 let hash = 0;

 for(
   let i = 0;
   i < content.length;
   i++
 ){

   hash =
    (
      (
       hash << 5
      )
      -
      hash
    )
    +
    content.charCodeAt(i);

   hash |= 0;
 }


 return String(hash);

}



export class MysticEyeCodeDiscoveryBridge {


 observe(
   input: CodeDiscoveryInput,
 ):
 MysticEyeObservationContract {


   return {

    id:
      createObservationId(input),


    source:
      "CODE_DISCOVERY",


    filePath:
      input.filePath,


    fileName:
      input.filePath
       .split(/[\\/]/)
       .pop()
       ?? "unknown",


    contentHash:
      createContentHash(
        input.content,
      ),


    architectureRole:
      input.architectureRole
      ??
      null,


    observedAt:
      Date.now(),

   };

 }

}