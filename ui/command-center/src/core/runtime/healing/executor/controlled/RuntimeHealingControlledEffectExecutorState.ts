/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Controlled Effect Executor State v1.0
 *
 * Purpose:
 * - Represent final controlled execution readiness
 * - Separate permission state from real healing impact
 *
 * Boundary:
 * - Read only
 * - No automatic execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingControlledEffectExecutorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingControlledEffectExecutorState {


    module:
        "RUNTIME_HEALING_CONTROLLED_EFFECT_EXECUTOR";


    status:
        RuntimeHealingControlledEffectExecutorStatus;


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