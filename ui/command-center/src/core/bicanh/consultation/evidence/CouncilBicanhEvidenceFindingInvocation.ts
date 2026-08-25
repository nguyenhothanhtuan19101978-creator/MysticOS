import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import {
  CouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingConsumer";


import type {
  CouncilBicanhEvidenceFinding,
} from "./CouncilBicanhEvidenceFindingContract";


export class CouncilBicanhEvidenceFindingInvocation {


  private readonly bundle =
    new CouncilBicanhEvidenceBundleInvocation();


  private readonly consumer =
    new CouncilBicanhEvidenceFindingConsumer();



  invoke(
    request: {
      requester:string;
      checkpoint:string;
    },
  ):
    CouncilBicanhEvidenceFinding {


    const evidence =
      this.bundle.invoke(request);


    return this.consumer.assess(
      evidence,
    );

  }

}