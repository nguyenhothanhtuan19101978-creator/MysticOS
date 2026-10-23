import type {
  CouncilDecisionDemand,
} from "./CouncilDecisionDemandContract";

import type {
  CouncilDecisionContext,
} from "./CouncilDecisionContextContract";

import type {
  CouncilEvidenceAuthorityEvaluation,
} from "../../bicanh/consultation/evidence/CouncilEvidenceAuthorityEvaluatorContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../../bicanh/consultation/evidence/CouncilBicanhAutonomousEvidenceWorkContract";

import type {
  CouncilDecisionRequest,
} from "./CouncilDecisionRequestFormationContract";

import {
  councilDecisionContextAssembler,
} from "./CouncilDecisionContextAssembler";

import {
  councilDecisionRequestFormation,
} from "./CouncilDecisionRequestFormation";

export interface CouncilDecisionDemandRequestFormationInput {
  readonly demand: CouncilDecisionDemand;

  readonly evidenceWork:
    CouncilBicanhAutonomousEvidenceWorkResponse;
}

export interface CouncilDecisionDemandRequestFormationResult {
  readonly request:
    CouncilDecisionRequest;

  readonly decisionContext:
    CouncilDecisionContext;

  readonly evidenceAuthority:
    CouncilEvidenceAuthorityEvaluation;
}

export class CouncilDecisionDemandRequestFormation {
  form(
    input:
      CouncilDecisionDemandRequestFormationInput,
  ):
    CouncilDecisionDemandRequestFormationResult {

    if (!input) {
      throw new Error(
        "Council decision demand request formation requires input",
      );
    }

    const {
      demand,
      evidenceWork,
    } = input;

    if (!demand) {
      throw new Error(
        "Council decision demand request formation requires demand",
      );
    }

    if (!evidenceWork) {
      throw new Error(
        "Council decision demand request formation requires evidence work",
      );
    }

    if (!evidenceWork.workingMemoryEntry) {
      throw new Error(
        "Council decision demand request formation requires working memory entry",
      );
    }

    if (!evidenceWork.decisionContext) {
      throw new Error(
        "Council decision demand request formation requires evidence decision context",
      );
    }

    if (
      demand.requester.trim() !==
      evidenceWork.workingMemoryEntry.requester.trim()
    ) {
      throw new Error(
        "Council decision demand requester does not match evidence context requester",
      );
    }

    if (
      demand.question.trim() !==
      evidenceWork.decisionContext.question.trim()
    ) {
      throw new Error(
        "Council decision demand question does not match evidence context question",
      );
    }

    if (evidenceWork.decisionReady !== true) {
      throw new Error(
        "Council decision demand request formation requires decision-ready evidence work",
      );
    }

    if (evidenceWork.evidenceAvailable !== true) {
      throw new Error(
        "Council decision demand request formation requires available evidence",
      );
    }

    if (
      evidenceWork.decisionContext.decisionReady !==
      evidenceWork.decisionReady
    ) {
      throw new Error(
        "Council decision demand readiness does not match evidence decision context",
      );
    }

    const authority =
      evidenceWork.authority;

    if (!authority) {
      throw new Error(
        "Council decision demand request formation requires evidence authority",
      );
    }

    if (authority.state !== "AUTHORITATIVE") {
      throw new Error(
        `Council decision demand request formation requires authoritative evidence: ${authority.state}`,
      );
    }

    if (authority.authoritative !== true) {
      throw new Error(
        "Council decision demand request formation requires authoritative evidence",
      );
    }

    if (authority.complete !== true) {
      throw new Error(
        "Council decision demand request formation requires complete evidence",
      );
    }

    if (authority.available !== true) {
      throw new Error(
        "Council decision demand request formation requires available evidence authority",
      );
    }

    const decisionContext =
      councilDecisionContextAssembler.assemble({
        evidence:
          evidenceWork.decisionContext,

        realityInspection:
          null,
      });

    if (decisionContext.decisionReady !== true) {
      throw new Error(
        "Council decision demand request formation produced a context that is not decision-ready",
      );
    }

    const formed =
      councilDecisionRequestFormation.form({
        requester:
          demand.requester,

        question:
          demand.question,

        reason:
          demand.reason,

        decisionContext,

        evidenceAuthority:
          authority,
      });

    return {
      request:
        formed.request,

      decisionContext:
        formed.decisionContext,

      evidenceAuthority:
        formed.evidenceAuthority,
    };
  }
}

export const councilDecisionDemandRequestFormation =
  new CouncilDecisionDemandRequestFormation();
