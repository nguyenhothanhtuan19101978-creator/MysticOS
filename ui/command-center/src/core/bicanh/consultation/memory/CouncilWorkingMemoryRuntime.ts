import type {
  CouncilBicanhEvidenceFinding,
} from "../evidence/CouncilBicanhEvidenceFindingContract";


import type {
  CouncilEvidenceWorkingMemoryEntry,
} from "./CouncilEvidenceWorkingMemoryContract";


import {
  CouncilEvidenceWorkingMemoryStore,
} from "./CouncilEvidenceWorkingMemoryStore";



export class CouncilWorkingMemoryRuntime {


  private readonly store:
    CouncilEvidenceWorkingMemoryStore;



  constructor(
  store?:
    CouncilEvidenceWorkingMemoryStore,
) {

  this.store =
    store ??
    new CouncilEvidenceWorkingMemoryStore();

}




  /**
   * Expose shared evidence memory store
   * for runtime integrations.
   */
  getStore():
    CouncilEvidenceWorkingMemoryStore {

    return this.store;

  }





  recordFinding(
    finding:
      CouncilBicanhEvidenceFinding,
  ):
    CouncilEvidenceWorkingMemoryEntry {


    const entry:
      CouncilEvidenceWorkingMemoryEntry = {


      kind:
        "COUNCIL_EVIDENCE_WORKING_MEMORY_ENTRY",



      id:
        finding.workId
          ? `council-evidence:${finding.workId}:${finding.checkpoint}`
          : crypto.randomUUID(),



      checkpoint:
        finding.checkpoint,



      assessment:
        finding.assessment,



      finding:
        finding.finding,



      recommendation:
        finding.recommendation,



      references: [

        {

          evidenceId:
            finding.checkpoint,


          checkpoint:
            finding.checkpoint,


          source:
            "BICANH",


          kind:
            "BUNDLE",


          capturedAt:
            finding.capturedAt,

        },

      ],



      createdAt:
        new Date().toISOString(),

    };



    this.store.remember(
      entry,
    );



    return entry;

  }





  recall(
    checkpoint?:
      string,
  ):
    readonly CouncilEvidenceWorkingMemoryEntry[] {


    return this.store.recall({

      checkpoint,

    });

  }


}