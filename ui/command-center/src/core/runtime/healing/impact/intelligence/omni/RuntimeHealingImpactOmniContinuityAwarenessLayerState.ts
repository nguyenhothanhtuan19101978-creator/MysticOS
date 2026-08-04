/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Omni Continuity Awareness Layer State v1.0
 *
 * Purpose:
 * - Represent total intelligence continuity awareness
 * - Preserve highest-level continuity observation
 *
 * Boundary:
 * - Read only
 * - Awareness observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactOmniContinuityAwarenessLayerStatus =
    | "OMNI_AWARENESS_FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactOmniContinuityAwarenessLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_OMNI_CONTINUITY_AWARENESS_LAYER";


    status:
        RuntimeHealingImpactOmniContinuityAwarenessLayerStatus;


    reason:
        string;


    evidenceId:
        string | null;


    confidence:
        number;


    readonly:
        true;


    createdAt:
        number;
}