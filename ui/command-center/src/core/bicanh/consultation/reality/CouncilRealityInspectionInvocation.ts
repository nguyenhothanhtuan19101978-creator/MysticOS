import {
  councilBicanhRealityInspectionInvocation,
} from "./CouncilBicanhRealityInspectionInvocation";

import type {
  CouncilBicanhRealityInspectionResponse,
} from "./CouncilBicanhRealityInspectionContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export interface CouncilRealityInspectionRequest {

  readonly requester:
    string;

  readonly workId:
    string;

  readonly question:
    string;

  readonly securityContext:
    SecurityContext;

}


export class CouncilRealityInspectionInvocation {

  async invoke(
    request:
      CouncilRealityInspectionRequest,
  ):
    Promise<CouncilBicanhRealityInspectionResponse> {

    return await (
      councilBicanhRealityInspectionInvocation
        .invoke(request)
    );

  }

}


export const councilRealityInspectionInvocation =
  new CouncilRealityInspectionInvocation();
