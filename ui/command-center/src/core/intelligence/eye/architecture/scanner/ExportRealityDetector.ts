/**
 * MCK-EYE-003.4.1
 *
 * Export Contract Detector
 */


import fs from "fs";


import {
 ArtifactIntegrityIssue
}
from "./ArtifactIntegrityIssue";



export class ExportRealityDetector {


 detect(
  file:string
 )
 :
 ArtifactIntegrityIssue | null
 {


  const content =
  fs.readFileSync(
   file,
   "utf8"
  );



  if(
   content.length > 50 &&
   !content.includes("export")
  ){


   return {


    file,


    type:
    "NO_EXPORT",


    severity:
    "MEDIUM",


    message:
    "Module has implementation but no export contract",


    recommendation:
    "Review architecture exposure",


    detectedAt:
    new Date().toISOString()


   };


  }



  return null;


 }


}