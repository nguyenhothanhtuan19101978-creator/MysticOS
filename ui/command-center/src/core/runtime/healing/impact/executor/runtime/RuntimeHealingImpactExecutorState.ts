/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Executor State v1.0
 *
 * Purpose:
 * - Represent healing impact executor readiness
 * - Separate execution context from real mutation
 *
 * Boundary:
 * - Read only
 * - No direct impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactExecutorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactExecutorState {


    module:
        "RUNTIME_HEALING_IMPACT_EXECUTOR";


    status:
        RuntimeHealingImpactExecutorStatus;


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