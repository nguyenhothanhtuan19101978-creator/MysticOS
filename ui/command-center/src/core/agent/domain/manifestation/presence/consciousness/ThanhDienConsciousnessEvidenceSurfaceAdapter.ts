/**
 * MCK-CONSCIOUSNESS-127.18
 *
 * ThanhDien Consciousness Evidence Surface Adapter
 *
 * Converts governance evidence
 * into intelligence surface model.
 */

import type {
    ThanhDienConsciousnessGovernanceEvidence
}
from "./ThanhDienConsciousnessGovernanceEvidence";


import type {
    ThanhDienConsciousnessEvidenceSurface
}
from "./ThanhDienConsciousnessEvidenceSurface";


export function bindThanhDienConsciousnessEvidenceSurface(
    evidence:
    ThanhDienConsciousnessGovernanceEvidence
):
ThanhDienConsciousnessEvidenceSurface {


    return {

        identityId:
            evidence.identityId,


        status:
            evidence.governanceState,


        confidence:
            evidence.confidence,


        observation:
            createObservation(
                evidence
            ),


        evidenceReferences:
            [
                ...evidence.evidenceReferences,
                "consciousness-evidence-surface"
            ],


        createdAt:
            evidence.createdAt

    };

}



function createObservation(
    evidence:
    ThanhDienConsciousnessGovernanceEvidence
): string {


    return [
        "Consciousness observation:",
        evidence.evidenceType,
        "confidence",
        evidence.confidence
    ].join(" ");

}