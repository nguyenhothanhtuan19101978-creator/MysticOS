/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Reflection Layer State v1.0
 *
 * Purpose:
 * - Represent intelligence continuity reflection awareness
 * - Preserve insight observation continuity
 *
 * Boundary:
 * - Read only
 * - Reflection observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceContinuumReflectionLayerStatus =
    | "REFLECTION_FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceContinuumReflectionLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_REFLECTION_LAYER";


    status:
        RuntimeHealingImpactIntelligenceContinuumReflectionLayerStatus;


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