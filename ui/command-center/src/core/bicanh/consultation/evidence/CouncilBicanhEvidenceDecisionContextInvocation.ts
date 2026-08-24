import {
  queryBus,
} from "../../../communication";


import type {
  CouncilBicanhRealityAssessmentResponse,
} from "./CouncilBicanhRealityAssessmentContract";


import type {
  CouncilBicanhEvidenceDecisionContextRequest,
  CouncilBicanhEvidenceDecisionContextResponse,
} from "./CouncilBicanhEvidenceDecisionContextContract";


export class CouncilBicanhEvidenceDecisionContextInvocation {


  invoke(
    request:
      CouncilBicanhEvidenceDecisionContextRequest,
  ): CouncilBicanhEvidenceDecisionContextResponse {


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

      throw new Error(
        "Cannot create Council Decision Context without Reality Assessment",
      );

    }


    const decisionReadiness =
      assessment.assessment === "OBSERVED"
        ? "READY"
        : assessment.assessment === "PARTIAL"
          ? "LIMITED"
          : "BLOCKED";


    const constraints =
      assessment.assessment === "OBSERVED"
        ? [
            "Evidence is available",
            "Runtime is observable",
            "Decision still requires Council/Foundation authority",
          ]
        : [
            "Evidence completeness is insufficient",
            "Avoid irreversible Reality modification",
          ];


    const guidance =
      assessment.assessment === "OBSERVED"

        ? "Council may proceed with informed evaluation using the supplied Evidence context."

        : assessment.assessment === "PARTIAL"

          ? "Council should request additional Evidence before evaluating major changes."

          : "Council should restore Evidence availability before proceeding.";


    return {

      kind:
        "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",


      checkpoint:
        assessment.checkpoint,


      question:
        request.question,


      assessment,


      decisionReadiness,


      constraints,


      guidance,


      createdAt:
        new Date().toISOString(),

    };

  }

}