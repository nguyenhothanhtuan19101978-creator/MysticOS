import type {
  CouncilDecisionOutcome,
} from "./CouncilDecisionOutcomeContract";

import type {
  CouncilDecisionProducer as CouncilDecisionProducerContract,
  CouncilDecisionProductionRequest,
} from "./CouncilDecisionProducerContract";


export class CouncilDecisionProducer
  implements CouncilDecisionProducerContract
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


    const codeEvidence =
      handoff.decisionContext.evidence
        ?.codeEvidence;


    const evidence:
      string[] =
      handoff.evidenceAuthority.authoritative &&
      codeEvidence
        ? [
            typeof codeEvidence === "string"
              ? codeEvidence
              : JSON.stringify(codeEvidence),
          ]
        : [];


    return {

      decisionId,


      requester:
        handoff.decisionRequest.requester,


      question:
        handoff.decisionRequest.question,


      answer:
        request.answer.trim(),


      evidence,


      status:
        "DECIDED",


      createdAt:
        new Date().toISOString(),

    };

  }

}


export const councilDecisionProducer =
  new CouncilDecisionProducer();