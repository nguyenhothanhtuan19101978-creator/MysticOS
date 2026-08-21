/**
 * MCK-ARCHITECTURE-GUARDIAN-002.7.1
 *
 * Architecture Drift Evidence Writer
 *
 * Persist architecture evolution evidence
 *
 */


import fs from "node:fs";

import path from "node:path";


import {
  ArchitectureDriftReport
} from "./ArchitectureDriftDetector";



export class ArchitectureDriftEvidenceWriter {



  private directory =
    "evidence/architecture-drift";




  write(

    drift:
      ArchitectureDriftReport

  ){



    if(
      !fs.existsSync(
        this.directory
      )
    ){

      fs.mkdirSync(

        this.directory,

        {
          recursive:true
        }

      );

    }




    const file =

      path.join(

        this.directory,

        "MCK-ARCHITECTURE-GUARDIAN-002.7-drift.json"

      );





    const evidence = {


      generatedAt:

        new Date()

        .toISOString(),



      source:

        "MysticEyes",



      health:

        drift.health,



      summary:{

        addedDomains:

          Object.keys(
            drift.addedDomains
          )
          .length,


        reducedDomains:

          Object.keys(
            drift.reducedDomains
          )
          .length,


        addedFiles:

          drift.addedFiles.length,


        removedFiles:

          drift.removedFiles.length

      },



      drift



    };





    fs.writeFileSync(

      file,

      JSON.stringify(

        evidence,

        null,

        2

      ),

      "utf8"

    );





    return file;

  }



}