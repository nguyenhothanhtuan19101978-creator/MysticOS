import type {
  CouncilBicanhEvidenceContentResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceContentContract.js";

import type {
  CouncilBicanhEvidenceRuntimeResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceRuntimeContract.js";

import type {
  CouncilBicanhEvidenceRetrievalResponse,
} from "../retrieval/CouncilBicanhEvidenceRetrievalContract.js";

import type {
  DurableRealityProofVerification,
} from "../verification/DurableRealityProofVerificationContract.js";

import type {
  CouncilBicanhEvidenceBundle,
  CouncilBicanhEvidenceBundleRequest,
} from "./CouncilBicanhEvidenceBundleContract.js";

export class CouncilBicanhEvidenceBundleAssembler {
  assemble(
    request: CouncilBicanhEvidenceBundleRequest,
    content: CouncilBicanhEvidenceContentResponse | null,
    runtime: CouncilBicanhEvidenceRuntimeResponse | null,
    fileEvidence: CouncilBicanhEvidenceRetrievalResponse,
    realityProofVerification:
      DurableRealityProofVerification | null,
  ): CouncilBicanhEvidenceBundle {
    const capturedAt =
      new Date().toISOString();

    if (!request.resource) {
      throw new Error(
        "Council Evidence Bundle requires an evidence resource",
      );
    }

    const available =
      fileEvidence.available === true;

    const manifestComplete =
      fileEvidence.available === true;

    return {
      kind:
        "COUNCIL_BICANH_EVIDENCE_BUNDLE",

      checkpoint:
        request.checkpoint,

      resource:
        request.resource,

      available,

      capturedAt,

      content:
        content as CouncilBicanhEvidenceContentResponse,

      runtime:
        runtime as CouncilBicanhEvidenceRuntimeResponse,

      fileEvidence,

      realityProofVerification,

      manifest: {
        kind:
          "COUNCIL_BICANH_EVIDENCE_MANIFEST",

        checkpoint:
          request.checkpoint,

        capturedAt,

        sources: [
          "BICANH_CONTENT",
          "BICANH_RUNTIME",
          "BICANH_FILE_EVIDENCE",
        ],

        capabilities: [
          "GET_CONTENT",
          "GET_RUNTIME",
          "GET_FILE_EVIDENCE",
        ],

        complete:
          manifestComplete,
      },
    };
  }
}
