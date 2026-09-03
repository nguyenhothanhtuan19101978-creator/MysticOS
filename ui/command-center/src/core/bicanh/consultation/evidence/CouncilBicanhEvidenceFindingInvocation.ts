import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import {
  CouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingConsumer";


import type {
  CouncilBicanhEvidenceFinding,
} from "./CouncilBicanhEvidenceFindingContract";


import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export interface CouncilBicanhEvidenceFindingRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext;

}


export class CouncilBicanhEvidenceFindingInvocation {

  private readonly bundle =
    new CouncilBicanhEvidenceBundleInvocation();


  private readonly consumer =
    new CouncilBicanhEvidenceFindingConsumer();


  async invoke(
    request:
      CouncilBicanhEvidenceFindingRequest,
  ):
    Promise<CouncilBicanhEvidenceFinding> {


    const bundle =
      await this.bundle.invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        resource:
          request.resource,

        securityContext:
          request.securityContext,

      });


    return this.consumer.assess(
      bundle,
    );

  }

}