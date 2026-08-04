/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Awareness Layer State v1.0
 *
 * Purpose:
 * - Represent intelligence continuity awareness
 * - Preserve awareness observation continuity
 *
 * Boundary:
 * - Read only
 * - Awareness observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceContinuumAwarenessLayerStatus =
    | "AWARENESS_FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceContinuumAwarenessLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_AWARENESS_LAYER";


    status:
        RuntimeHealingImpactIntelligenceContinuumAwarenessLayerStatus;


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