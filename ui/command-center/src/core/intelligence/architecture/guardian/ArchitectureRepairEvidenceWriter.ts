/**
 * MCK-ARCHITECTURE-GUARDIAN-002.9
 *
 * Repair Plan Evidence
 *
 */


import fs from "node:fs";


import {
 ArchitectureRepairRecommendation
}
from "./ArchitectureRepairRecommendation";




export class ArchitectureRepairEvidenceWriter {



 write(

 recommendations:
 ArchitectureRepairRecommendation[]

 ){




 const directory =
  "evidence/architecture-repair";



 if(
  !fs.existsSync(directory)
 ){

  fs.mkdirSync(
   directory,
   {
    recursive:true
   }
  );

 }




 const file =
 `${directory}/MCK-ARCHITECTURE-GUARDIAN-002.9-repair-plan.json`;





 fs.writeFileSync(

  file,

  JSON.stringify(

   {

    generatedAt:
     new Date()
     .toISOString(),


    source:
     "MysticEyes",


    recommendations

   },

   null,

   2

  ),

  "utf8"

 );




 return file;


 }


}