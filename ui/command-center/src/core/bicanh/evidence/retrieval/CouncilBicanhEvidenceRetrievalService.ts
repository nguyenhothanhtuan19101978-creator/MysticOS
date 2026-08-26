import type {
  CouncilBicanhEvidenceRetrievalRequest,
  CouncilBicanhEvidenceRetrievalResponse,
} from "./CouncilBicanhEvidenceRetrievalContract";

import {
  BrowserCouncilBicanhEvidenceFileProvider,
} from "./BrowserCouncilBicanhEvidenceFileProvider";


export class CouncilBicanhEvidenceRetrievalService {

  private readonly provider =
    new BrowserCouncilBicanhEvidenceFileProvider();


  async retrieve(
    request:
      CouncilBicanhEvidenceRetrievalRequest,
  ):
    Promise<CouncilBicanhEvidenceRetrievalResponse> {


    const file =
      await this.provider.capture(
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