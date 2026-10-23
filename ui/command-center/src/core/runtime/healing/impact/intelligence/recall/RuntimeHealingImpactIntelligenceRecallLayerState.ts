/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Intelligence Recall Layer State v1.0
 *
 * Purpose:
 * - Represent intelligence memory recall state
 * - Connect unified memory context with intelligence analysis
 *
 * Boundary:
 * - Read only
 * - Interpretation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceRecallLayerStatus =
    | "RECALLED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceRecallLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_RECALL_LAYER";


    status:
        RuntimeHealingImpactIntelligenceRecallLayerStatus;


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