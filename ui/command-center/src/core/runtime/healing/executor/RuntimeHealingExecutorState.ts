/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Executor State v1.0
 *
 * Purpose:
 * - Represent executor readiness
 * - Separate execution capability from authorization
 *
 * Boundary:
 * - Read only state
 * - No governance decision
 * - No automatic execution
 */


export type RuntimeHealingExecutorStatus =
    | "AUTHORIZED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingExecutorState {


    module:
        "RUNTIME_HEALING_EXECUTOR";


    status:
        RuntimeHealingExecutorStatus;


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