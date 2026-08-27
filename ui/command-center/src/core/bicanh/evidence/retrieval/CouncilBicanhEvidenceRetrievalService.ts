import type {
  CouncilBicanhEvidenceRetrievalRequest,
  CouncilBicanhEvidenceRetrievalResponse,
} from "./CouncilBicanhEvidenceRetrievalContract";

import {
  BrowserCouncilBicanhEvidenceFileProvider,
} from "./BrowserCouncilBicanhEvidenceFileProvider";

import type {
  CouncilBicanhEvidenceFileProvider,
} from "./CouncilBicanhEvidenceFileProvider";


export class CouncilBicanhEvidenceRetrievalService {

  private readonly provider:
    CouncilBicanhEvidenceFileProvider;


  constructor(
    provider:
      CouncilBicanhEvidenceFileProvider =
        new BrowserCouncilBicanhEvidenceFileProvider(),
  ) {

    this.provider =
      provider;

  }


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
                request.resource,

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
