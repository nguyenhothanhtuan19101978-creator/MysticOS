import type {
  CouncilBicanhRealityInspectionResponse,
} from "./CouncilBicanhRealityInspectionContract";


export interface CouncilRealityInspectionRequest {

  requester:
    string;

  workId:
    string;

  question:
    string;

}


export class CouncilRealityInspectionInvocation {


  invoke(
    request:
      CouncilRealityInspectionRequest,
  ):
    CouncilBicanhRealityInspectionResponse {


    if (
      !request.question
      ||
      request.question.trim().length === 0
    ) {

      return {

        available:
          false,

        capability:
          "INSPECT-REALITY",

        report:
          null,

      };

    }


    /**
     * Consultation boundary response.
     *
     * Reality inspection provider
     * will be attached here.
     *
     * Current checkpoint:
     * preserve contract propagation.
     */

    return {

      available:
        true,

      capability:
        "INSPECT-REALITY",

      report: {

        requester:
          request.requester,

        workId:
          request.workId,

        question:
          request.question,

        source:
          "BICANH-CONSULTATION-REALITY",

      },

    };

  }

}


export const councilRealityInspectionInvocation =
  new CouncilRealityInspectionInvocation();