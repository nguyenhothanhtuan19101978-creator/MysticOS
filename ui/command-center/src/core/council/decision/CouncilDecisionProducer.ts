import type {
  CouncilDecisionOutcome,
} from "./CouncilDecisionOutcomeContract";

import type {
  CouncilDecisionProducer,
  CouncilDecisionProductionRequest,
} from "./CouncilDecisionProducerContract";


export class CouncilDecisionProducer
  implements CouncilDecisionProducer
{

  produce(
    request:
      CouncilDecisionProductionRequest,
  ):
    CouncilDecisionOutcome {

    if (!request) {
      throw new Error(
        "CouncilDecisionProducer requires request",
      );
    }


    const handoff =
      request.handoff;


    if (
      handoff.authorization.state !== "AUTHORIZED" ||
      handoff.authorization.authorized !== true
    ) {
      throw new Error(
        "CouncilDecisionProducer requires AUTHORIZED handoff",
      );
    }


    if (
      !handoff.decisionRequest.requester?.trim()
    ) {
      throw new Error(
        "CouncilDecisionProducer requires requester",
      );
    }


    if (
      !handoff.decisionRequest.question?.trim()
    ) {
      throw new Error(
        "CouncilDecisionProducer requires question",
      );
    }


    if (!request.answer?.trim()) {
      throw new Error(
        "CouncilDecisionProducer requires explicit Council answer",
      );
    }


    const decisionId =
      `council-decision-${Date.now()}`;


    return {

      decisionId,

      requester:
        handoff.decisionRequest.requester,

      question:
        handoff.decisionRequest.question,

      answer:
        request.answer.trim(),

      evidence:
        handoff.evidenceAuthority.authoritative
          ? [
              ...handoff.decisionContext.evidence
                .codeEvidence
                ?.map(
                  item =>
                    typeof item === "string"
                      ? item
                      : JSON.stringify(item),
                )
                ?? [],
            ]
          : [],

      status:
        "DECIDED",

      createdAt:
        new Date().toISOString(),

    };

  }

}


export const councilDecisionProducer =
  new CouncilDecisionProducer();
