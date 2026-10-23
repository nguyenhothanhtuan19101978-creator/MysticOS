import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  CouncilEvidenceNeed,
} from "./CouncilEvidenceNeedContract";

import type {
  CouncilEvidenceRequest,
} from "./CouncilEvidenceRequestContract";


export interface CouncilEvidenceRequestPlannerInput {

  readonly requester:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

  readonly question:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext;

  readonly need:
    CouncilEvidenceNeed;
}


export class CouncilEvidenceRequestPlanner {

  plan(
    input:
      CouncilEvidenceRequestPlannerInput,
  ):
    CouncilEvidenceRequest {

    if (
      !input.need.needed
    ) {
      throw new Error(
        "Cannot create an evidence request when evidence is not needed.",
      );
    }


    return {

      kind:
        "COUNCIL_EVIDENCE_REQUEST",

      requester:
        input.requester,

      workId:
        input.workId,

      objective:
        input.objective,

      question:
        input.question,

      checkpoint:
        input.checkpoint,

      resource:
        input.resource,

      securityContext:
        input.securityContext,
    };
  }
}


export const councilEvidenceRequestPlanner =
  new CouncilEvidenceRequestPlanner();