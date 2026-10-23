/**
 * MysticOS Runtime Healing Governance
 *
 * Runtime Healing Governance Decision State v1.0
 *
 * Purpose:
 * - Represent governance awareness before healing execution
 * - Translate constitutional guard signal
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No authority
 * - No mutation
 */



export type RuntimeHealingGovernanceDecisionStatus =
    | "APPROVED"
    | "REVIEW_REQUIRED"
    | "BLOCKED";



export interface RuntimeHealingGovernanceDecisionState {


    module:
        "RUNTIME_HEALING_GOVERNANCE_DECISION";


    status:
        RuntimeHealingGovernanceDecisionStatus;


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