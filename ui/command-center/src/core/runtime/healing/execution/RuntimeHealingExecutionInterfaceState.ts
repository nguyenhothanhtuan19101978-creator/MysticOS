/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Execution Interface State v1.0
 *
 * Purpose:
 * - Represent execution interface readiness
 * - Define boundary between adapter and executor
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingExecutionInterfaceStatus =
    | "AVAILABLE"
    | "WAITING_REVIEW"
    | "UNAVAILABLE";



export interface RuntimeHealingExecutionInterfaceState {


    module:
        "RUNTIME_HEALING_EXECUTION_INTERFACE";


    status:
        RuntimeHealingExecutionInterfaceStatus;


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