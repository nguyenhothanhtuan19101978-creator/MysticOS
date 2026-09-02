import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../../bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextContract";

import type {
  RealityInspectionReport,
} from "../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type {
  CouncilDecisionContext,
} from "./CouncilDecisionContextContract";

export interface CouncilDecisionContextAssemblyRequest {

  readonly evidence:
    CouncilBicanhEvidenceDecisionContext;

  readonly realityInspection?:
    RealityInspectionReport
    | null;
}

export class CouncilDecisionContextAssembler {

  assemble(
    request:
      CouncilDecisionContextAssemblyRequest,
  ):
    CouncilDecisionContext {

    const realityInspection =
      request.realityInspection
      ?? null;

    return {

      kind:
        "COUNCIL_DECISION_CONTEXT",

      evidence:
        request.evidence,

      realityInspection,

      realityInspectionAvailable:
        realityInspection !== null,

      /**
       * Do not promote inspection success into
       * decision readiness.
       *
       * Evidence Decision Context remains authoritative.
       */
      decisionReady:
        request.evidence.decisionReady,

      createdAt:
        new Date().toISOString(),
    };
  }
}

export const councilDecisionContextAssembler =
  new CouncilDecisionContextAssembler();

