import {
  queryBus,
} from "../../../communication";


import {
  CouncilBicanhRealityAssessmentInvocation,
} from "./CouncilBicanhRealityAssessmentInvocation";


import type {
  CouncilBicanhEvidenceDecisionContext,
  CouncilBicanhEvidenceDecisionContextRequest,
} from "./CouncilBicanhEvidenceDecisionContextContract";


import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";


export class CouncilBicanhEvidenceDecisionContextInvocation {

  private readonly assessment =
    new CouncilBicanhRealityAssessmentInvocation();


  async invoke(
    request:
      CouncilBicanhEvidenceDecisionContextRequest,
  ):
    Promise<CouncilBicanhEvidenceDecisionContext> {


    const reality =
      await this.assessment.invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint,

        resource:
          request.resource,

        evidenceBundle:
          request.evidenceBundle,

        securityContext:
          request.securityContext,

      });


    const dashboardSnapshot =
      queryBus.execute<EvidenceContentSnapshot>({
        name:
          "GET_DASHBOARD_SNAPSHOT",

        payload: {
          requester:
            request.requester,

          securityContext:
            request.securityContext,
        },
      });


    if (dashboardSnapshot === null) {

      throw new Error(
        "Council Decision Context requires GET_DASHBOARD_SNAPSHOT",
      );

    }


    return {

      kind:
        "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

      requester:
        request.requester,

      workId:
        request.workId ??
        request.checkpoint,

      objective:
        request.objective ??
        request.question,

      checkpoint:
        request.checkpoint,

      assessment:
        reality.assessment,

      severity:
        reality.severity,

      question:
        request.question,

      decisionReady:
        reality.assessment === "OBSERVED",

      realityDiagnostics:
        reality.diagnostics,

      dashboardSnapshot,

      fileEvidenceContent:
        reality.fileEvidenceContent ?? "",

      createdAt:
        new Date().toISOString(),

    };

  }

}