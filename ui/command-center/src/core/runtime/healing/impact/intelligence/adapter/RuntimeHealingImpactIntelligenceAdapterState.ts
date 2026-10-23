/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Intelligence Adapter State v1.0
 *
 * Purpose:
 * - Represent intelligence interpretation state
 * - Bridge runtime evidence to intelligence layer
 *
 * Boundary:
 * - Read only
 * - Interpretation only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceAdapterStatus =
    | "ANALYZED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceAdapterState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_ADAPTER";


    status:
        RuntimeHealingImpactIntelligenceAdapterStatus;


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