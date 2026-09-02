import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhRealityInspectionResponse,
} from "./CouncilBicanhRealityInspectionContract";

export class CouncilRealityInspectionInvocation {

  invoke(
    request: {
      readonly requester: string;
      readonly workId: string;
      readonly question: string;
    },
  ):
    CouncilBicanhRealityInspectionResponse {

    const response =
      queryBus.execute<
        CouncilBicanhRealityInspectionResponse
      >({
        name:
          "INSPECT_REALITY",

        payload: {

          requester:
            request.requester,

          workId:
            request.workId,

          question:
            request.question,

        },

      });

    if (response === null) {

      return {

        capability:
          "INSPECT-REALITY",

        available:
          false,

        capturedAt:
          new Date().toISOString(),

        report:
          null,

      };

    }

    return response;

  }

}

export const councilRealityInspectionInvocation =
  new CouncilRealityInspectionInvocation();

