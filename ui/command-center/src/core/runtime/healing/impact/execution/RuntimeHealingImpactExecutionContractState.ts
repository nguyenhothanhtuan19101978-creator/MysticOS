/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Contract State v1.0
 *
 * Purpose:
 * - Represent impact execution contract readiness
 * - Separate execution definition from real impact
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactExecutionContractStatus =
    | "DEFINED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactExecutionContractState {


    module:
        "RUNTIME_HEALING_IMPACT_EXECUTION_CONTRACT";


    status:
        RuntimeHealingImpactExecutionContractStatus;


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