/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact
 * Intelligence Maturity Assessment State v1.0
 *
 * Purpose:
 * - Represent runtime intelligence maturity observation
 * - Evaluate learning evolution continuity
 *
 * Boundary:
 * - Read only
 * - Assessment only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingImpactIntelligenceMaturityAssessmentStatus =
    | "EVOLVING"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactIntelligenceMaturityAssessmentState {


    module:
        "RUNTIME_HEALING_IMPACT_INTELLIGENCE_MATURITY_ASSESSMENT";


    status:
        RuntimeHealingImpactIntelligenceMaturityAssessmentStatus;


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