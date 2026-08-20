/**
 * MCK-EYE-003.4.1
 *
 * Physical Empty Artifact Detector
 */


import fs from "fs";


import type { ArtifactIntegrityIssue } from "./ArtifactIntegrityIssue";



export class EmptyArtifactDetector {


 detect(
  file:string
 )
 :
 ArtifactIntegrityIssue | null
 {


  if(
   !fs.existsSync(file)
  ){

   return null;

  }



  const content =
  fs.readFileSync(
   file,
   "utf8"
  )
  .trim();



  if(
   content.length === 0
  ){


   return {


    file,


    type:
    "EMPTY_FILE",


    severity:
    "HIGH",


    message:
    "Architecture artifact contains no implementation",


    recommendation:
    "Trigger repair recommendation",


    detectedAt:
    new Date().toISOString()


   };


  }



  return null;


 }


}