import {
  councilBicanhRealityInspectionInvocation,
} from "./CouncilBicanhRealityInspectionInvocation";

import type {
  CouncilBicanhRealityInspectionResponse,
} from "./CouncilBicanhRealityInspectionContract";

export interface CouncilRealityInspectionRequest {
  readonly requester: string;
  readonly workId: string;
  readonly question: string;
}

export class CouncilRealityInspectionInvocation {

  invoke(
    request:
      CouncilRealityInspectionRequest,
  ):
    CouncilBicanhRealityInspectionResponse {

    return (
      councilBicanhRealityInspectionInvocation
        .invoke(request)
    );
  }
}

export const councilRealityInspectionInvocation =
  new CouncilRealityInspectionInvocation();