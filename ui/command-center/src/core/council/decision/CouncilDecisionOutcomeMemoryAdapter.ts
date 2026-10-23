import type {
  CouncilDecisionMemoryRecord,
} from "../../bicanh/consultation/memory/CouncilDecisionMemoryContract";

import type {
  CouncilDecisionOutcome,
} from "./CouncilDecisionOutcomeContract";


export class CouncilDecisionOutcomeMemoryAdapter {


  adapt(
    outcome:
      CouncilDecisionOutcome,
  ):
    CouncilDecisionMemoryRecord {

    if (!outcome) {
      throw new Error(
        "CouncilDecisionOutcomeMemoryAdapter requires outcome",
      );
    }


    if (
      outcome.status !== "DECIDED"
    ) {
      throw new Error(
        "CouncilDecisionOutcomeMemoryAdapter requires DECIDED outcome",
      );
    }


    if (!outcome.requester?.trim()) {
      throw new Error(
        "CouncilDecisionOutcomeMemoryAdapter requires requester",
      );
    }


    if (!outcome.question?.trim()) {
      throw new Error(
        "CouncilDecisionOutcomeMemoryAdapter requires question",
      );
    }


    if (!outcome.answer?.trim()) {
      throw new Error(
        "CouncilDecisionOutcomeMemoryAdapter requires answer",
      );
    }


    /*
     * The explicit Council decision path currently has
     * `requester` as its canonical actor identity,
     * while the existing memory contract calls the same
     * persisted identity `memberId`.
     *
     * Keep this mapping explicit at the adapter boundary.
     */
    const memberId =
      outcome.requester.trim();


    return {

      id:
        outcome.decisionId,

      memberId,

      question:
        outcome.question.trim(),

      answer:
        outcome.answer.trim(),

      evidence:
        [...outcome.evidence],

      status:
        "ACCEPTED",

      createdAt:
        outcome.createdAt,

    };

  }

}


export const councilDecisionOutcomeMemoryAdapter =
  new CouncilDecisionOutcomeMemoryAdapter();
