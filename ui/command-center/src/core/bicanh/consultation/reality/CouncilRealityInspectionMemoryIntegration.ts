import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract";

import {
  CouncilEvidenceWorkingMemoryStore,
} from "../memory/CouncilEvidenceWorkingMemoryStore";


export class CouncilRealityInspectionMemoryIntegration {

  private readonly memory:
    CouncilEvidenceWorkingMemoryStore;


  constructor(
    memory:
      CouncilEvidenceWorkingMemoryStore,
  ) {
    this.memory = memory;
  }


  remember(
    artifact:
      BrowserRealityProofArtifact,
  ): void {

    this.memory.remember({

      kind:
        "COUNCIL_EVIDENCE_WORKING_MEMORY_ENTRY",

      id:
        artifact.proofId,

      checkpoint:
        "LIVE",

      assessment:
        artifact.valid
          ? "OBSERVED"
          : "UNAVAILABLE",

      finding:
        artifact.valid
          ? `Browser reality observed: ${artifact.title}`
          : "Browser reality inspection failed",

      recommendation:
        artifact.valid
          ? "Use observed reality artifact as current evidence"
          : "Retry reality inspection",

      references: [
        {
          evidenceId:
            artifact.proofId,

          checkpoint:
            "LIVE",

          source:
            "BICANH",

          kind:
            "CONTENT",

          capturedAt:
            artifact.capturedAt,
        },
      ],

      createdAt:
        new Date().toISOString(),

    });
  }


  recall() {
    return this.memory.recall({
      checkpoint:
        "LIVE",
    });
  }

}