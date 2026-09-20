import {
  CouncilAutonomousEvidenceSupply,
} from "./supply/CouncilAutonomousEvidenceSupply";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import type {
  CouncilEvidenceRequest,
} from "./CouncilEvidenceRequestContract";

import type {
  CouncilEvidenceResponse,
} from "./CouncilEvidenceResponseContract";

export class CouncilEvidenceRequestInvocation {
  private readonly codeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider;
  private readonly evidenceSupply: CouncilAutonomousEvidenceSupply;

  constructor(
    codeEvidenceProvider?: CouncilBicanhCodeEvidenceProvider,
    evidenceSupply: CouncilAutonomousEvidenceSupply =
      new CouncilAutonomousEvidenceSupply(),
  ) {
    this.codeEvidenceProvider = codeEvidenceProvider;
    this.evidenceSupply = evidenceSupply;
  }

  async invoke(
    request: CouncilEvidenceRequest,
  ): Promise<CouncilEvidenceResponse> {
    const supplied =
      await this.evidenceSupply.supply({
        requester: request.requester,
        checkpoint: request.checkpoint,
        work: request.workId,
        question: request.question,
        resource: request.resource,
        securityContext: request.securityContext,
      });
console.log(
  "=== AUTONOMOUS EVIDENCE SUPPLY DIAGNOSTIC ===",
  JSON.stringify(
    {
      accepted: supplied.accepted,
      availability: supplied.availability,
      grounding: supplied.grounding,
      reason: supplied.reason,
      resource: request.resource,
      requester: request.requester,
      checkpoint: request.checkpoint,
      work: request.work,
    },
    null,
    2,
  ),
);
    
    const bundle =
      supplied.evidence as CouncilBicanhEvidenceBundle | null;

    let codeEvidence;

    if (this.codeEvidenceProvider) {
      try {
        codeEvidence =
          await this.codeEvidenceProvider.capture(request.question);
      } catch {
        codeEvidence = undefined;
      }
    }

    const now = new Date().toISOString();

    return {
      kind: "COUNCIL_EVIDENCE_RESPONSE",
      request,
      accepted:
        supplied.accepted &&
        bundle !== null,
      available:
        supplied.availability === "AVAILABLE" &&
        bundle !== null,
      bundle:
        bundle
          ? {
              ...bundle,
              codeEvidence,
            }
          : null,
      respondedAt: now,
    };
  }
}
