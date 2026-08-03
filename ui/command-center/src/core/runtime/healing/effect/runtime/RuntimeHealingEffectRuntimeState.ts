/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Effect Runtime State v1.0
 *
 * Purpose:
 * - Represent healing effect runtime readiness
 * - Separate runtime context from real system impact
 *
 * Boundary:
 * - Read only
 * - No direct effect execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingEffectRuntimeStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingEffectRuntimeState {


    module:
        "RUNTIME_HEALING_EFFECT_RUNTIME";


    status:
        RuntimeHealingEffectRuntimeStatus;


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
