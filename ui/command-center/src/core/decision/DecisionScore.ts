import type { Decision } from "./Decision";

export function calculateScore(

    decision: Decision

) {

    return (

        decision.priority * 0.35 +

        decision.reward * 0.35 +

        decision.confidence * 0.20 -

        decision.risk * 0.10

    );

}