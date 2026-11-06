import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhEvidenceRuntimeRequest,
  CouncilBicanhEvidenceRuntimeResponse,
} from "./CouncilBicanhEvidenceRuntimeContract";


export class CouncilBicanhEvidenceRuntimeInvocation {

  async invoke(
    request:
      CouncilBicanhEvidenceRuntimeRequest,
  ):
    Promise<CouncilBicanhEvidenceRuntimeResponse> {

    const runtime =
      await queryBus.executeAsync<
        CouncilBicanhEvidenceRuntimeResponse
      >({
        name:
          "GET_RUNTIME",

        payload: {
          requester:
            request.requester,

          securityContext:
            request.securityContext,
        },
      });

    if (
      runtime === null
    ) {
      return {
        source: {
          url: "",
          route: "",
          title: "",
        },

        capability:
          "GET_RUNTIME",

        available:
          false,

        capturedAt:
          new Date().toISOString(),

        document: {
          readyState:
            "complete",

          hasBody:
            false,

          bodyChildCount:
            0,
        },

        runtime: {
          userAgent:
            "",

          online:
            false,
        },

        rendering: {
          hasRenderableSurface:
            false,

          reality3D: {
            canvasPresent:
              false,

            ready:
              false,

            livingScenePresent:
              false,
          },
        },

        health: {
          errors: [
            "GET_RUNTIME unavailable",
          ],

          warnings: [],
        },

        retrievedAt:
          new Date().toISOString(),
      };
    }

    return runtime;
  }
}
