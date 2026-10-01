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
      CouncilBicanhEvidenceContentResponse | null,

    runtime:
      CouncilBicanhEvidenceRuntimeResponse | null,

    fileEvidence:
      CouncilBicanhEvidenceRetrievalResponse,

  ):
    CouncilBicanhEvidenceBundle {


    const capturedAt =
      new Date().toISOString();



    /*
     * FILE EVIDENCE IS AUTHORITATIVE
     *
     * MCK-015:
     *
     * GET_FILE_EVIDENCE
     *        |
     *        v
     * real evidence resource
     *
     * Content/runtime are observational.
     */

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
        request.resource!,


      available,


      capturedAt,


      content:
        content,


      runtime:
        runtime,


      fileEvidence,


      manifest:
      {

        kind:
          "COUNCIL_BICANH_EVIDENCE_MANIFEST",


        checkpoint:
          request.checkpoint,


        capturedAt,


        sources:
        [
          ...(content
            ? [
                "BICANH_CONTENT",
              ]
            : []),

          ...(runtime
            ? [
                "BICANH_RUNTIME",
              ]
            : []),

          "BICANH_FILE_EVIDENCE",
        ],


        capabilities:
        [
          ...(content
            ? [
                "GET_CONTENT",
              ]
            : []),

          ...(runtime
            ? [
                "GET_RUNTIME",
              ]
            : []),

          "GET_FILE_EVIDENCE",
        ],


        complete:
          manifestComplete,

      },


    };

  }

}
