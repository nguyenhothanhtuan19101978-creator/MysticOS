/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Controlled Execution State v1.0
 *
 * Purpose:
 * - Represent controlled execution readiness
 * - Separate governance permission from healing action
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No mutation
 * - No authority
 */


export type RuntimeHealingControlledExecutionStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "DENIED";



export interface RuntimeHealingControlledExecutionState {


    module:
        "RUNTIME_HEALING_CONTROLLED_EXECUTION";


    status:
        RuntimeHealingControlledExecutionStatus;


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