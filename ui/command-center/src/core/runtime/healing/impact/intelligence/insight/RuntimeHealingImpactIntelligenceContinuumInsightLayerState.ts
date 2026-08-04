/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Continuum Insight Layer State v1.0
 *
 * Purpose:
 * - Represent intelligence continuity insight awareness
 * - Preserve insight observation continuity
 *
 * Boundary:
 * - Read only
 * - Insight observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceContinuumInsightLayerStatus =
    | "INSIGHT_FORMING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceContinuumInsightLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_CONTINUUM_INSIGHT_LAYER";


    status:
        RuntimeHealingImpactIntelligenceContinuumInsightLayerStatus;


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