/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Execution Orchestrator State v1.0
 *
 * Purpose:
 * - Represent execution orchestration readiness
 * - Separate coordination from permission and execution
 *
 * Boundary:
 * - Read only
 * - No direct healing action
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingExecutionOrchestratorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingExecutionOrchestratorState {


    module:
        "RUNTIME_HEALING_EXECUTION_ORCHESTRATOR";


    status:
        RuntimeHealingExecutionOrchestratorStatus;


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