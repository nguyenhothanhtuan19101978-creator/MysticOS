import type { Decision } from "./Decision";
import type { DecisionResult } from "./DecisionResult";

import { calculateScore } from "./DecisionScore";

export function evaluateDecision(
    decision: Decision
): DecisionResult {

    const score = calculateScore(decision);

    return {

        approved: score >= 60,

        score,

        reason:
            score >= 60
                ? "APPROVED"
                : "REJECTED",

    };

}