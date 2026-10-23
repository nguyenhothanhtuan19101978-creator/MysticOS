/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Registry Layer State v1.0
 *
 * Purpose:
 * - Represent intelligence continuity registry awareness
 * - Preserve continuity record observation
 *
 * Boundary:
 * - Read only
 * - Registry observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceContinuumRegistryLayerStatus =
    | "REGISTRY_FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceContinuumRegistryLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_REGISTRY_LAYER";


    status:
        RuntimeHealingImpactIntelligenceContinuumRegistryLayerStatus;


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