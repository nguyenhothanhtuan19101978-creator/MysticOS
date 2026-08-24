import type {
  CouncilBicanhEvidenceRetrievalRequest,
  CouncilBicanhEvidenceRetrievalResponse,
} from "./CouncilBicanhEvidenceRetrievalContract";


import {
  DefaultCouncilBicanhEvidenceFileProvider,
} from "./CouncilBicanhEvidenceFileProvider";


export class CouncilBicanhEvidenceRetrievalService {


  private readonly provider =
    new DefaultCouncilBicanhEvidenceFileProvider();



  retrieve(
    request:
      CouncilBicanhEvidenceRetrievalRequest,
  ):
    CouncilBicanhEvidenceRetrievalResponse {


    const file =
      this.provider.capture(
        request.resource,
      );


    return {

      source:
        "BICANH",

      capability:
        "GET_FILE_EVIDENCE",


      available:
        file.available,


      evidence:
        file.available
        ? {

            kind:
              "FILE_CONTENT",

            resource:
              file.resource,

            content:
              file.content ?? "",

            capturedAt:
              file.capturedAt,

          }
        : null,


      retrievedAt:
        new Date().toISOString(),

    };

  }

}