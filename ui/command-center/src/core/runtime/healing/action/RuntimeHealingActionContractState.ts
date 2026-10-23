/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Action Contract State v1.0
 *
 * Purpose:
 * - Represent healing action contract readiness
 * - Separate action definition from action execution
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingActionContractStatus =
    | "DEFINED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingActionContractState {


    module:
        "RUNTIME_HEALING_ACTION_CONTRACT";


    status:
        RuntimeHealingActionContractStatus;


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