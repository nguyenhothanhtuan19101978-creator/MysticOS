import type {
  CouncilChallengeResponse,
} from "../challenge/CouncilChallengeContract";

import type {
  CouncilDecisionMemoryRecord,
} from "./CouncilDecisionMemoryContract";

export class CouncilDecisionMemoryAdapter {
  adapt(
    memberId: string,
    question: string,
    response: CouncilChallengeResponse,
  ): CouncilDecisionMemoryRecord | null {
    /*
     * REJECTED is not a decision-memory record.
     *
     * A rejected challenge may be retained by the challenge
     * subsystem, but it must not silently become a decision.
     */
    if (response.status === "REJECTED") {
      return null;
    }

    return {
      id: `decision-${response.challengeId}`,
      memberId,
      question,
      answer: response.answer,
      evidence: [...response.evidence],
      status:
        response.status === "OPEN"
          ? "PROPOSED"
          : response.status,
      createdAt: response.createdAt,
    };
  }
}