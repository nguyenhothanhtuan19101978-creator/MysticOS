import { CouncilAutonomousEvidenceSupply } from "./supply/CouncilAutonomousEvidenceSupply";

import type { CouncilBicanhEvidenceBundle } from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type { CouncilBicanhCodeEvidenceProvider } from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import type { CouncilEvidenceRequest } from "./CouncilEvidenceRequestContract";

import type { CouncilEvidenceResponse } from "./CouncilEvidenceResponseContract";

import { DefaultCouncilBicanhEvidenceResourceDiscovery } from "../../evidence/discovery/CouncilBicanhEvidenceResourceDiscovery";

import { NodeCouncilBicanhEvidenceResourceCatalog } from "../../evidence/discovery/NodeCouncilBicanhEvidenceResourceCatalog";

import type { CouncilBicanhRealityProofVerificationProvider } from "../../evidence/verification/CouncilBicanhRealityProofVerificationProvider";

export class CouncilEvidenceRequestInvocation {
  private readonly codeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider;

  private readonly evidenceSupply: CouncilAutonomousEvidenceSupply;

  private readonly resourceDiscovery: DefaultCouncilBicanhEvidenceResourceDiscovery;

  constructor(
    codeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider,
    evidenceSupply?: CouncilAutonomousEvidenceSupply,
    resourceDiscovery: DefaultCouncilBicanhEvidenceResourceDiscovery = new DefaultCouncilBicanhEvidenceResourceDiscovery(
      new NodeCouncilBicanhEvidenceResourceCatalog(),
    ),
    realityProofVerificationProvider?: CouncilBicanhRealityProofVerificationProvider,
  ) {
    this.codeEvidenceProvider = codeEvidenceProvider;

    this.evidenceSupply =
      evidenceSupply ??
      new CouncilAutonomousEvidenceSupply(realityProofVerificationProvider);

    this.resourceDiscovery = resourceDiscovery;
  }

  async invoke(
    request: CouncilEvidenceRequest,
  ): Promise<CouncilEvidenceResponse> {
    const discoveredResource =
      request.resource ??
      (
        await this.resourceDiscovery.discover({
          requester: request.requester,
          workId: request.workId,
          objective: request.objective,
          question: request.question,
          checkpoint: request.checkpoint,
        })
      ).candidates[0]?.resource;

    const supplied = await this.evidenceSupply.supply({
      requester: request.requester,
      checkpoint: request.checkpoint,
      workId: request.workId,
      question: request.question,
      resource: discoveredResource,
      securityContext: request.securityContext,
    });
    console.log(
      "=== EVIDENCE REQUEST SUPPLY RESULT ===",
      JSON.stringify(
        {
          accepted: supplied.accepted,

          availability: supplied.availability,

          grounding: supplied.grounding,

          hasEvidence: supplied.evidence !== null,

          reason: supplied.reason,

          evidenceType: supplied.evidence?.constructor?.name,
        },
        null,
        2,
      ),
    );
    const bundle = supplied.evidence as CouncilBicanhEvidenceBundle | null;

    let codeEvidence;

    if (this.codeEvidenceProvider) {
      try {
        codeEvidence = await this.codeEvidenceProvider.capture(
          request.question,
        );
      } catch {
        codeEvidence = undefined;
      }
    }

    const now = new Date().toISOString();

    return {
      kind: "COUNCIL_EVIDENCE_RESPONSE",
      request,
      accepted: supplied.accepted && bundle !== null,
      available: supplied.availability === "AVAILABLE" && bundle !== null,
      bundle: bundle
        ? {
            ...bundle,
            codeEvidence,
          }
        : null,
      respondedAt: now,
    };
  }
}
