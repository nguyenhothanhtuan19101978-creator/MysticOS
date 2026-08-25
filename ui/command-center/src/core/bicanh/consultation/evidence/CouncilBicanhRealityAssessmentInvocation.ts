import {
  queryBus,
} from "../../../communication";


import type {
  CouncilBicanhRealityAssessmentRequest,
  CouncilBicanhRealityAssessmentResponse,
} from "./CouncilBicanhRealityAssessmentContract";


import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


import {
  DefaultCouncilBicanhEvidenceFindingConsumer,
} from "./CouncilBicanhEvidenceFindingConsumer";



export class CouncilBicanhRealityAssessmentInvocation {


  private readonly consumer =
    new DefaultCouncilBicanhEvidenceFindingConsumer();



  invoke(
    request:
      CouncilBicanhRealityAssessmentRequest,
  ): CouncilBicanhRealityAssessmentResponse {


    const bundle =
      queryBus.execute<CouncilBicanhEvidenceBundle>({
        name:
          "GET_EVIDENCE_BUNDLE",

        payload: {

          requester:
            request.requester,

          checkpoint:
            request.checkpoint,

        },
      });



    if (!bundle) {

      throw new Error(
        "Council cannot obtain Evidence Bundle from Bí Cảnh",
      );

    }



    console.log(
      "REALITY ASSESSMENT RECEIVED BUNDLE",
      {
        kind:
          bundle.kind,

        available:
          bundle.available,

        hasManifest:
          bundle.manifest !== undefined,

        manifest:
          bundle.manifest,
      },
    );



    const finding =
      this.consumer.assess(
        bundle,
      );



    return {

      kind:
        "COUNCIL_BICANH_REALITY_ASSESSMENT",


      checkpoint:
        finding.checkpoint,


      assessment:
        finding.assessment,


      severity:
        finding.severity,


      evidence: {

        content:
          finding.contentAvailable,


        runtime:
          finding.runtimeAvailable,


        manifest:
          finding.manifestComplete,

      },


      finding:
        finding.finding,


      recommendation:
        finding.recommendation,


      assessedAt:
        new Date().toISOString(),

    };

  }

}