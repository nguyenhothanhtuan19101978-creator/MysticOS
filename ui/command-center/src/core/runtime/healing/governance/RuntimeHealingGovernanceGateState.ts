/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Governance Gate State v1.0
 *
 * Purpose:
 * - Represent governance boundary evaluation
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No mutation
 */


export type RuntimeHealingGovernanceGateStatus =
    | "APPROVED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingGovernanceGateState {


    module:
        "RUNTIME_HEALING_GOVERNANCE_GATE";


    status:
        RuntimeHealingGovernanceGateStatus;


    reason:
        string;


    readonly:
        true;


    createdAt:
        number;

}