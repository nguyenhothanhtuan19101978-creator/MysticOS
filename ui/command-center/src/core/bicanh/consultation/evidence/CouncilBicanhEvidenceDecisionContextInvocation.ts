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

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

export class CouncilBicanhEvidenceDecisionContextInvocation {

  private readonly assessment:
    CouncilBicanhRealityAssessmentInvocation;

  constructor(
    realityProofVerificationProvider?:
      CouncilBicanhRealityProofVerificationProvider,
  ) {
    this.assessment =
      new CouncilBicanhRealityAssessmentInvocation(
        realityProofVerificationProvider,
      );
  }

  async invoke(
    request: CouncilBicanhEvidenceDecisionContextRequest,
  ): Promise<CouncilBicanhEvidenceDecisionContext> {

    const reality =
      await this.assessment.invoke({
        requester: request.requester,
        checkpoint: request.checkpoint,
        resource: request.resource,
        evidenceBundle: request.evidenceBundle,
        realityInspection: request.realityInspection ?? null,
        securityContext: request.securityContext,
      });

    const dashboardSnapshot =
      await queryBus.executeAsync<EvidenceContentSnapshot>({
        name: "GET_DASHBOARD_SNAPSHOT",

        payload: {
          requester: request.requester,
          securityContext: request.securityContext,
        },
      });

    if (dashboardSnapshot === null) {
      throw new Error(
        "Council Decision Context requires GET_DASHBOARD_SNAPSHOT",
      );
    }

    const resource =
      request.resource ??
      request.evidenceBundle?.resource;

    if (!resource) {
      throw new Error(
        "Council Decision Context requires an evidence resource",
      );
    }

    return {
      kind: "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

      requester: request.requester,

      workId:
        request.workId ??
        request.checkpoint,

      objective:
        request.objective ??
        request.question,

      checkpoint: request.checkpoint,

      resource,

      assessment: reality.assessment,

      severity: reality.severity,

      question: request.question,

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
