/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Effect Contract State v1.0
 *
 * Purpose:
 * - Represent healing effect contract readiness
 * - Separate effect definition from real impact
 *
 * Boundary:
 * - Read only
 * - No effect execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingEffectContractStatus =
    | "DEFINED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingEffectContractState {


    module:
        "RUNTIME_HEALING_EFFECT_CONTRACT";


    status:
        RuntimeHealingEffectContractStatus;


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