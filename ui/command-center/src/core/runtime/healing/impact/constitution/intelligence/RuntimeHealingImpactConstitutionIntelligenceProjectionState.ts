/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Constitution Intelligence Projection State v1.0
 *
 * Purpose:
 * - Represent projected constitutional intelligence state
 * - Transform predictive awareness into governance insight context
 *
 * Boundary:
 * - Read only
 * - Governance insight only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactConstitutionIntelligenceProjectionStatus =
    | "PROJECTED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactConstitutionIntelligenceProjectionState {


    module:
        "RUNTIME_HEALING_IMPACT_CONSTITUTION_INTELLIGENCE_PROJECTION";


    status:
        RuntimeHealingImpactConstitutionIntelligenceProjectionStatus;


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