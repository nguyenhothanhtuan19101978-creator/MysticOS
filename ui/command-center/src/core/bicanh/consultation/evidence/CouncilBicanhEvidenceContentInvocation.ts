import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhEvidenceContentRequest,
  CouncilBicanhEvidenceContentResponse,
} from "./CouncilBicanhEvidenceContentContract";


export class CouncilBicanhEvidenceContentInvocation {

  async invoke(
  request:
    CouncilBicanhEvidenceContentRequest,
):
  Promise<CouncilBicanhEvidenceContentResponse> {

    const content =
  await queryBus.executeAsync({
        name:
          "GET_CONTENT",

        payload: {
          requester:
            request.requester,

          securityContext:
            request.securityContext,
        },
      });

    return {
      source:
        "BICANH",

      capability:
        "GET_CONTENT",

      available:
        content !== null &&
        content !== undefined,

      content,

      retrievedAt:
        new Date().toISOString(),
    };
  }
}