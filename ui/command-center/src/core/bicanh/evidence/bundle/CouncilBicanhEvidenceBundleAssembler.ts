import type {
  CouncilBicanhEvidenceContentResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceContentContract";

import type {
  CouncilBicanhEvidenceRuntimeResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceRuntimeContract";

import type {
  CouncilBicanhEvidenceRetrievalResponse,
} from "../retrieval/CouncilBicanhEvidenceRetrievalContract";

import type {
  CouncilBicanhEvidenceBundle,
  CouncilBicanhEvidenceBundleRequest,
} from "./CouncilBicanhEvidenceBundleContract";


export class CouncilBicanhEvidenceBundleAssembler {

  assemble(
    request:
      CouncilBicanhEvidenceBundleRequest,

    content:
      CouncilBicanhEvidenceContentResponse,

    runtime:
      CouncilBicanhEvidenceRuntimeResponse,

    fileEvidence:
      CouncilBicanhEvidenceRetrievalResponse,

  ):
    CouncilBicanhEvidenceBundle {


    const capturedAt =
      new Date().toISOString();


    const available =
      content.available === true &&
      runtime.rendering !== undefined &&
      runtime.health !== undefined &&
      fileEvidence.available === true;


    return {

      kind:
        "COUNCIL_BICANH_EVIDENCE_BUNDLE",

      checkpoint:
        request.checkpoint,

      available,

      capturedAt,


      content,

      runtime,

      fileEvidence,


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
          available,

      },

    };

  }

}