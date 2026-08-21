/**
 * MCK-ARCHITECTURE-GUARDIAN-002
 *
 * Autonomous Architecture Discovery Runtime
 *
 * Source:
 * Mystic Eyes
 *
 * Pipeline:
 *
 * Codebase
 *    ↓
 * File Discovery
 *    ↓
 * Mystic Eyes Discovery Adapter
 *    ↓
 * Architecture Registry Generator
 *    ↓
 * Evidence Snapshot
 *
 */


import fs from "node:fs";
import path from "node:path";


import {
  MysticEyesRegistryAdapter
} from "./adapters/MysticEyesRegistryAdapter";


import {
  ArchitectureRegistryGenerator
} from "./ArchitectureRegistryGenerator";


import {
  discoverSourceFiles
} from "./CodebaseFileDiscovery";

import {
 ArchitectureClassifier
}
from "./ArchitectureClassifier";


import {
 ArchitectureReportGenerator
}
from "./ArchitectureReportGenerator";

import {
 ArchitectureMemorySnapshotStore
}
from "./ArchitectureMemorySnapshotStore";

import {
 ArchitectureDriftDetector
}
from "./ArchitectureDriftDetector";


import {
 ArchitectureMemoryLoader
}
from "./ArchitectureMemoryLoader";

import {
  ArchitectureDriftEvidenceWriter
}
from "./ArchitectureDriftEvidenceWriter";

import {
 ArchitectureConstitutionValidator
}
from "./ArchitectureConstitutionValidator";

import {
 ArchitectureRepairRecommendationEngine
}
from "./ArchitectureRepairRecommendation";


import {
 ArchitectureRepairEvidenceWriter
}
from "./ArchitectureRepairEvidenceWriter";

interface GuardianEvidence {

  generatedAt:string;

  source:string;

  manualEntries:number;

  statistics:{
    filesScanned:number;
    architectureNodes:number;
  };

  nodes:unknown[];

}




export class MCKArchitectureGuardian002 {


  private registryAdapter:
    MysticEyesRegistryAdapter;


  private registryGenerator:
    ArchitectureRegistryGenerator;



  constructor(){

    this.registryAdapter =
      new MysticEyesRegistryAdapter();


    this.registryGenerator =
      new ArchitectureRegistryGenerator();

  }



  run(){


    console.log(
      `
=====================================
MCK-ARCHITECTURE-GUARDIAN-002

AUTONOMOUS DISCOVERY

Source:
Mystic Eyes

=====================================
`
    );



    /*
     *
     * STEP 1
     *
     * Discover source files
     *
     */


    const files =
      discoverSourceFiles(
        "src"
      );

    const classifier =
 new ArchitectureClassifier();


const classifiedNodes =
 classifier.classify(
   files
 );


const reportGenerator =
 new ArchitectureReportGenerator();


const architectureReport =
 reportGenerator.generate(
   classifiedNodes
 );
const currentSnapshot = {


  id:
    Date.now()
    .toString(),


  generatedAt:
    new Date()
    .toISOString(),


  source:
    "MysticEyes",


  total:
    architectureReport.total,


  domains:
    architectureReport.domains,


  files

};


const memoryLoader =
  new ArchitectureMemoryLoader();



const previousSnapshot =
  memoryLoader.loadLatest();



if(previousSnapshot){


  const driftDetector =
    new ArchitectureDriftDetector();



  const drift =
    driftDetector.compare(

      previousSnapshot,

      currentSnapshot

    );



  const driftWriter =
  new ArchitectureDriftEvidenceWriter();


const driftEvidence =
  driftWriter.write(
    drift
  );


console.log(`

=====================================

ARCHITECTURE DRIFT SUMMARY

=====================================


Health:

${drift.health}


Added Domains:

${Object.keys(
 drift.addedDomains
).length}


Reduced Domains:

${Object.keys(
 drift.reducedDomains
).length}


Added Files:

${drift.addedFiles.length}


Removed Files:

${drift.removedFiles.length}



Evidence:

${driftEvidence}


=====================================

`);


}



const memoryStore =
  new ArchitectureMemorySnapshotStore();



const snapshotId =
  memoryStore.save(
    currentSnapshot
  );



console.log(

`
Architecture Memory Snapshot:

${snapshotId}

`

);

 memoryStore.save({

   id:
     Date.now().toString(),


   generatedAt:
     new Date()
     .toISOString(),


   source:
     "MysticEyes",


   total:
     architectureReport.total,


   domains:
     architectureReport.domains

 });


console.log(
 `
Architecture Memory Snapshot:

${snapshotId}

`
);

 console.log(

JSON.stringify(
 architectureReport,
 null,
 2
)

);

    console.log(
      "Files discovered:",
      files.length
    );



    /*
     *
     * STEP 2
     *
     * Convert Mystic Eyes artifacts
     *
     * Current adapter boundary
     *
     */



    const mysticEyesArtifacts =
      files.map(
        file => ({

          filePath:file,

          symbolName:
            path.basename(
              file
            )
            .replace(
              /\.(tsx|ts)$/,
              ""
            ),


          kind:
            file.endsWith(".tsx")
              ? "component"
              : "module",


          runtimeCapabilities:
            [],


          dependencies:
            []

        })
      );




    /*
     *
     * STEP 3
     *
     * Normalize Registry Nodes
     *
     */



    const architectureNodes =
      this.registryAdapter.adapt(
        mysticEyesArtifacts
      );

    const constitutionValidator =
 new ArchitectureConstitutionValidator();



const violations =
 constitutionValidator.validate(
   architectureNodes
 );

const repairEngine =
 new ArchitectureRepairRecommendationEngine();



const repairPlan =
 repairEngine.generate(
   violations
 );



const repairWriter =
 new ArchitectureRepairEvidenceWriter();



const repairEvidence =
 repairWriter.write(
   repairPlan
 );



console.log(`

=====================================

ARCHITECTURE REPAIR PLAN

=====================================


Recommendations:

${repairPlan.length}


Evidence:

${repairEvidence}


=====================================

`);

console.log(`

=====================================

ARCHITECTURE CONSTITUTION

=====================================


Violations:

${violations.length}


=====================================

`);


    /*
     *
     * STEP 4
     *
     * Generate Registry
     *
     */



    const registry =
      this.registryGenerator.generate(
        architectureNodes
      );




    /*
     *
     * STEP 5
     *
     * Evidence
     *
     */



    const evidence:
      GuardianEvidence =
      {

        generatedAt:
          new Date()
          .toISOString(),


        source:
          "MysticEyes",


        manualEntries:
          0,


        statistics:
        {

          filesScanned:
            files.length,


          architectureNodes:
            architectureNodes.length

        },


        nodes:
          registry.nodes

      };



    this.writeEvidence(
      evidence
    );



    console.log(`

=====================================

MCK-ARCHITECTURE-GUARDIAN-002 RESULT

Source:
${evidence.source}

Files scanned:
${evidence.statistics.filesScanned}

Architecture nodes:
${evidence.statistics.architectureNodes}

Manual entries:
${evidence.manualEntries}

Evidence:
evidence/MCK-ARCHITECTURE-GUARDIAN-002-discovery.json

=====================================

`);



    console.log(
      `
=====================================
GUARDIAN COMPLETE
=====================================
`
    );


    return evidence;

  }





  private writeEvidence(
    evidence:GuardianEvidence
  ){


    const directory =
      "evidence";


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



    fs.writeFileSync(

      path.join(
        directory,
        "MCK-ARCHITECTURE-GUARDIAN-002-discovery.json"
      ),

      JSON.stringify(
        evidence,
        null,
        2
      ),

      "utf8"

    );


  }


}



if (
  import.meta.url ===
  `file://${process.argv[1]}`
){

  const guardian =
    new MCKArchitectureGuardian002();


  guardian.run();

}