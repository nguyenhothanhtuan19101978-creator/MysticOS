import {
  queryBus,
} from "../../../communication";


import type {
  CouncilBicanhRealityAssessmentResponse,
} from "../evidence/CouncilBicanhRealityAssessmentContract";


import type {
  CouncilRealityAssessmentSurfaceRequest,
  CouncilRealityAssessmentSurfaceState,
} from "./CouncilRealityAssessmentSurfaceContract";


export class CouncilRealityAssessmentSurface {

  async get(
    request:
      CouncilRealityAssessmentSurfaceRequest,
  ):
    Promise<CouncilRealityAssessmentSurfaceState> {


    try {

      const assessment =
        await queryBus.executeAsync<
          CouncilBicanhRealityAssessmentResponse
        >({

          name:
            "GET_BICANH_REALITY_ASSESSMENT",

          payload: {

            requester:
              request.requester,

            checkpoint:
              request.checkpoint,

            resource:
              request.resource,

            securityContext:
              request.securityContext,

          },

        });


      if (!assessment) {

        return {

          status:
            "ERROR",

          assessment:
            null,

          error:
            "Bí Cảnh Reality Assessment unavailable",

          updatedAt:
            new Date().toISOString(),

        };

      }


      return {

        status:
          "READY",

        assessment,

        error:
          null,

        updatedAt:
          new Date().toISOString(),

      };


    } catch (error) {

      return {

        status:
          "ERROR",

        assessment:
          null,

        error:
          error instanceof Error
            ? error.message
            : "Unknown Evidence error",

        updatedAt:
          new Date().toISOString(),

      };

    }

  }

}

