import { queryBus } from "../../../communication";

import { CouncilBicanhRealityAssessmentInvocation } from "./CouncilBicanhRealityAssessmentInvocation";

import type {
  CouncilBicanhEvidenceDecisionContext,
  CouncilBicanhEvidenceDecisionContextRequest,
} from "./CouncilBicanhEvidenceDecisionContextContract";

import type { EvidenceContentSnapshot } from "../../evidence/content/EvidenceContentContract";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

import { DefaultCouncilBicanhEvidenceResourceDiscovery } from "../../evidence/discovery/CouncilBicanhEvidenceResourceDiscovery";

import { NodeCouncilBicanhEvidenceResourceCatalog } from "../../evidence/discovery/NodeCouncilBicanhEvidenceResourceCatalog";

import type { CouncilBicanhEvidenceResourceDiscovery } from "../../evidence/discovery/CouncilBicanhEvidenceResourceDiscoveryContract";

export class CouncilBicanhEvidenceDecisionContextInvocation {
  private readonly assessment: CouncilBicanhRealityAssessmentInvocation;

  private readonly resourceDiscovery: CouncilBicanhEvidenceResourceDiscovery;

  constructor(
    realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
    resourceDiscovery?: CouncilBicanhEvidenceResourceDiscovery,
  ) {
    this.assessment = new CouncilBicanhRealityAssessmentInvocation(
      realityProofVerificationProvider,
    );

    this.resourceDiscovery =
      resourceDiscovery ??
      new DefaultCouncilBicanhEvidenceResourceDiscovery(
        new NodeCouncilBicanhEvidenceResourceCatalog(),
      );
  }

  async invoke(
    request: CouncilBicanhEvidenceDecisionContextRequest,
  ): Promise<CouncilBicanhEvidenceDecisionContext> {
    // Preserve an explicitly supplied resource or evidence bundle.
    let resource = request.resource ?? request.evidenceBundle?.resource;

    // Discover a resource only when the request does not provide one.
    if (!resource) {
      const discovery = await this.resourceDiscovery.discover({
        requester: request.requester,
        workId: request.workId ?? request.checkpoint,
        objective: request.objective ?? request.question,
        question: request.question,
        checkpoint: request.checkpoint,
      });

      if (discovery.available) {
        resource = discovery.candidates[0]?.resource;
      }
    }

    if (!resource) {
      throw new Error(
        "Council Decision Context requires an evidence resource; discovery found no candidates",
      );
    }

    // Resource resolution must happen before evidence assessment.
    // Discovery alone does not establish that evidence is verified.
    const reality = await this.assessment.invoke({
      requester: request.requester,
      checkpoint: request.checkpoint,
      resource,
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

    return {
      kind: "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",

      requester: request.requester,

      workId: request.workId ?? request.checkpoint,

      objective: request.objective ?? request.question,

      checkpoint: request.checkpoint,

      resource,

      assessment: reality.assessment,

      severity: reality.severity,

      question: request.question,

      decisionReady: reality.assessment === "OBSERVED",

      realityDiagnostics: reality.diagnostics,

      dashboardSnapshot,

      fileEvidenceContent: reality.fileEvidenceContent ?? "",

      codeEvidence: request.evidenceBundle?.codeEvidence,

      createdAt: new Date().toISOString(),
    };
  }
}
