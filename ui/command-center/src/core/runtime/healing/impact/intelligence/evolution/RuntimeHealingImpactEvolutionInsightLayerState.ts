/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Evolution Insight Layer State v1.0
 *
 * Purpose:
 * - Represent runtime intelligence evolution insight
 * - Preserve future adaptation awareness
 *
 * Boundary:
 * - Read only
 * - Insight observation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactEvolutionInsightLayerStatus =
    | "EMERGING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactEvolutionInsightLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_EVOLUTION_INSIGHT_LAYER";


    status:
        RuntimeHealingImpactEvolutionInsightLayerStatus;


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