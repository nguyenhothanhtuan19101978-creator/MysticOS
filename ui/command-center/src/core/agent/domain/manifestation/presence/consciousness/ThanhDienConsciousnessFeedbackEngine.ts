/**
 * MCK-CONSCIOUSNESS-127.15
 *
 * ThanhDien Consciousness Feedback Engine
 *
 * Governance:
 *
 * - Pure transformation
 * - No runtime ownership
 * - No identity mutation
 */

import type {
    ThanhDienConsciousnessSignal
} from "./ThanhDienConsciousnessSignal";


import type {
    ThanhDienConsciousnessFeedback
} from "./ThanhDienConsciousnessFeedback";


export function evolveThanhDienConsciousnessFeedback(
    signal: ThanhDienConsciousnessSignal
): ThanhDienConsciousnessFeedback {


    return {

        identityId:
            signal.identityId,


        awarenessLevel:
            normalizeAwareness(
                signal.activityLevel
            ),


        resonanceState:
            signal.presenceMode,


        evidenceReferences:
            [
                ...signal.evidenceReferences,
                "consciousness-feedback-loop"
            ],


        createdAt:
            new Date().toISOString()

    };

}



function normalizeAwareness(
    value:number
):number {

    return Math.max(
        0,
        Math.min(
            value,
            1
        )
    );

}