/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Controlled Impact Executor State v1.0
 *
 * Purpose:
 * - Represent final controlled impact execution readiness
 * - Separate approval state from real healing mutation
 *
 * Boundary:
 * - Read only
 * - No direct impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingControlledImpactExecutorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingControlledImpactExecutorState {


    module:
        "RUNTIME_HEALING_CONTROLLED_IMPACT_EXECUTOR";


    status:
        RuntimeHealingControlledImpactExecutorStatus;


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