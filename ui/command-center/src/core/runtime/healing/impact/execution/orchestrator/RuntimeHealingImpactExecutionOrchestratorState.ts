/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Orchestrator State v1.0
 *
 * Purpose:
 * - Represent execution orchestration state
 * - Separate coordination from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactExecutionOrchestratorStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactExecutionOrchestratorState {


    module:
        "RUNTIME_HEALING_IMPACT_EXECUTION_ORCHESTRATOR";


    status:
        RuntimeHealingImpactExecutionOrchestratorStatus;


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