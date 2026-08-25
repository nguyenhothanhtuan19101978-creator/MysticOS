import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import {
  CouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingConsumer";


export interface CouncilBicanhRealityAssessment {

  readonly kind:
    "COUNCIL_BICANH_REALITY_ASSESSMENT";


  readonly checkpoint:
    string;


  readonly assessment:
    "OBSERVED"
    | "PARTIAL"
    | "UNAVAILABLE";


  readonly severity:
    "INFO"
    | "WARNING"
    | "CRITICAL";


  readonly finding:
    string;


  readonly recommendation:
    string;


  readonly capturedAt:
    string;

}



export class CouncilBicanhRealityAssessmentInvocation {


  private readonly bundle =
    new CouncilBicanhEvidenceBundleInvocation();


  private readonly findingConsumer =
    new CouncilBicanhEvidenceFindingConsumer();



  invoke(
    request:{
      requester:string;
      checkpoint:string;
    },
  ):
    CouncilBicanhRealityAssessment {


    const bundle =
      this.bundle.invoke(
        request,
      );


    const finding =
      this.findingConsumer.assess(
        bundle,
      );



    return {

      kind:
        "COUNCIL_BICANH_REALITY_ASSESSMENT",


      checkpoint:
        request.checkpoint,


      assessment:
        finding.assessment,


      severity:
        finding.severity,


      finding:
        finding.finding,


      recommendation:
        finding.recommendation,


      capturedAt:
        finding.capturedAt,

    };

  }

}