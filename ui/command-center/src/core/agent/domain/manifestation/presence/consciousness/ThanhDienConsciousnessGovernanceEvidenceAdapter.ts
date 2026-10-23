/**
 * MCK-CONSCIOUSNESS-127.17
 *
 * Converts consciousness memory
 * into governance evidence.
 */

import type {
    ThanhDienConsciousnessInsightMemory
}
from "./ThanhDienConsciousnessInsightMemory";


import type {
    ThanhDienConsciousnessGovernanceEvidence
}
from "./ThanhDienConsciousnessGovernanceEvidence";


export function bindThanhDienConsciousnessGovernanceEvidence(
    memory: ThanhDienConsciousnessInsightMemory
):
ThanhDienConsciousnessGovernanceEvidence {


    return {

        identityId:
            memory.identityId,


        evidenceType:
            "consciousness-insight-observation",


        confidence:
            calculateConfidence(
                memory.awarenessLevel
            ),


        governanceState:
            "observed",


        evidenceReferences:
            [
                ...memory.evidenceReferences,
                "governance-evidence-binding"
            ],


        createdAt:
            memory.createdAt

    };

}


function calculateConfidence(
    awarenessLevel:number
):number {

    return Math.max(
        0,
        Math.min(
            awarenessLevel,
            1
        )
    );

}