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

  get(
    request:
      CouncilRealityAssessmentSurfaceRequest,
  ): CouncilRealityAssessmentSurfaceState {


    try {

      const assessment =
        queryBus.execute<CouncilBicanhRealityAssessmentResponse>({
          name:
            "GET_BICANH_REALITY_ASSESSMENT",

          payload: {

            requester:
              request.requester,

            checkpoint:
              request.checkpoint,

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