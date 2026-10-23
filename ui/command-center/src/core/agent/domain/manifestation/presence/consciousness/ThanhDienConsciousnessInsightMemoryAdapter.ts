/**
 * MCK-CONSCIOUSNESS-127.16
 *
 * ThanhDien Consciousness Insight Memory Adapter
 *
 * Converts consciousness feedback
 * into memory evidence.
 */

import type {
    ThanhDienConsciousnessFeedback
}
from "./ThanhDienConsciousnessFeedback";


import type {
    ThanhDienConsciousnessInsightMemory
}
from "./ThanhDienConsciousnessInsightMemory";


export function bindThanhDienConsciousnessInsightMemory(
    feedback: ThanhDienConsciousnessFeedback
):
ThanhDienConsciousnessInsightMemory {


    return {

        identityId:
            feedback.identityId,


        awarenessLevel:
            feedback.awarenessLevel,


        resonanceState:
            feedback.resonanceState,


        memoryType:
            "consciousness-insight",


        evidenceReferences:
            [
                ...feedback.evidenceReferences,
                "memory-binding"
            ],


        createdAt:
            feedback.createdAt

    };

}