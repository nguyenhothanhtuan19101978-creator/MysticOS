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

    const authority =
      evidenceWork.authority;

    if (!authority) {
      throw new Error(
        "Council decision demand request formation requires evidence authority",
      );
    }

    const decisionContext =
      councilDecisionContextAssembler.assemble({
        evidence:
          evidenceWork.decisionContext,

        realityInspection:
          null,
      });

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
