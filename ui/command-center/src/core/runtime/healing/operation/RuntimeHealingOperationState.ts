/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Operation State v1.0
 *
 * Purpose:
 * - Represent operational runtime readiness
 * - Separate operation definition from runtime effect
 *
 * Boundary:
 * - Read only
 * - No direct healing execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingOperationStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingOperationState {


    module:
        "RUNTIME_HEALING_OPERATION";


    status:
        RuntimeHealingOperationStatus;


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