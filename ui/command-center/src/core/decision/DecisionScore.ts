import type { Decision } from "./Decision";

export function calculateDecisionScore(
    decision: Decision
) {

    return (
        decision.confidence * 0.4 +
        decision.reward * 0.3 +
        decision.priority * 0.2 -
        decision.risk * 0.1
    );

}