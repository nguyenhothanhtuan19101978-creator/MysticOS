/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Knowledge Continuity Layer State v1.0
 *
 * Purpose:
 * - Represent accumulated intelligence continuity
 * - Preserve strategic awareness evolution
 *
 * Boundary:
 * - Read only
 * - Knowledge continuity only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactKnowledgeContinuityLayerStatus =
    | "INTEGRATED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactKnowledgeContinuityLayerState {


    module:
        "RUNTIME_HEALING_IMPACT_KNOWLEDGE_CONTINUITY_LAYER";


    status:
        RuntimeHealingImpactKnowledgeContinuityLayerStatus;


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