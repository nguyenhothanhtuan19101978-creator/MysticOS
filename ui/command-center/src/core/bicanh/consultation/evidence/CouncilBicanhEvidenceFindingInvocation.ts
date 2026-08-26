import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import {
  CouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingConsumer";


import type {
  CouncilBicanhEvidenceFinding,
} from "./CouncilBicanhEvidenceFindingContract";


export interface CouncilBicanhEvidenceFindingRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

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

      });


    return this.consumer.assess(
      bundle,
    );

  }

}