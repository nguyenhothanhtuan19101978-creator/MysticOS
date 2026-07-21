import type { Decision } from "./Decision";
import type { DecisionResult } from "./DecisionResult";

import { calculateDecisionScore }
from "./DecisionScore";

export function evaluateDecision(
    decision: Decision
): DecisionResult {

    const score =
        calculateDecisionScore(decision);

    return {

        approved: score >= 60,

        score,

        reason:
            score >= 60
                ? "APPROVED"
                : "REJECTED",

    };

}