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

  readonly need:
    CouncilEvidenceNeed;

}


export class CouncilEvidenceRequestPlanner {

  plan(
    need:
      CouncilEvidenceNeed,
  ):
    CouncilEvidenceRequest;

  plan(
    input:
      CouncilEvidenceRequestPlannerInput,
  ):
    CouncilEvidenceRequest;


  plan(
    input:
      CouncilEvidenceNeed
      |
      CouncilEvidenceRequestPlannerInput,
  ):
    CouncilEvidenceRequest {

    const need =
      "need" in input
        ? input.need
        : input;


    if (!need.needed) {

      throw new Error(
        "Cannot create an evidence request when evidence is not needed.",
      );

    }


    if ("need" in input) {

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

      };

    }


    return {

      kind:
        "COUNCIL_EVIDENCE_REQUEST",

      requester:
        "COUNCIL",

      workId:
        need.workId,

      objective:
        need.objective,

      question:
        need.question,

      checkpoint:
        need.checkpoint,

    };

  }

}


export const councilEvidenceRequestPlanner =
  new CouncilEvidenceRequestPlanner();