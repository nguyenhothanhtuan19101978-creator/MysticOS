/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Contract State v1.0
 *
 * Purpose:
 * - Represent healing impact contract readiness
 * - Separate impact definition from real mutation
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactContractStatus =
    | "DEFINED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactContractState {


    module:
        "RUNTIME_HEALING_IMPACT_CONTRACT";


    status:
        RuntimeHealingImpactContractStatus;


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