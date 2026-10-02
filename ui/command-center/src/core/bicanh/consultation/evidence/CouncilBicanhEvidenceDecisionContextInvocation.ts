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


    console.log(
      "=== DECISION CONTEXT INVOCATION REQUEST ===",
      JSON.stringify(
        {
          hasRealityInspection:
            request.realityInspection !== null &&
            request.realityInspection !== undefined,

          realityInspectionStatus:
            request.realityInspection?.status,

          observationCount:
            request.realityInspection?.observations?.length,

          requestKeys:
            Object.keys(request),
        },
        null,
        2,
      ),
    );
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
        realityInspection:
          request.realityInspection ?? null,

        securityContext:
          request.securityContext,


      });


    const dashboardSnapshot =
  await queryBus.executeAsync<EvidenceContentSnapshot>({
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


    console.log(
      "=== DECISION CONTEXT INVOCATION RESULT ===",
      JSON.stringify(
        {
          assessment: reality.assessment,
          severity: reality.severity,
          decisionReady: reality.assessment === "OBSERVED",
          realityInspectionStatus:
            request.realityInspection?.status,
        },
        null,
        2,
      ),
    );
        const resource =
      request.resource ??
      request.evidenceBundle?.resource;

    if (!resource) {
      throw new Error(
        "Council Decision Context requires an evidence resource",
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

      resource,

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
      
      codeEvidence:
  request.evidenceBundle?.codeEvidence,
    
      createdAt:
        new Date().toISOString(),

    };

  }

}
