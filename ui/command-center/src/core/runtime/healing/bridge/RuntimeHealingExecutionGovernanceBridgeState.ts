/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Execution Governance Bridge State v1.0
 *
 * Purpose:
 * - Represent bridge readiness between orchestration and runtime
 * - Keep governance boundary visible
 *
 * Boundary:
 * - Read only
 * - No healing execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingExecutionGovernanceBridgeStatus =
    | "CONNECTED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingExecutionGovernanceBridgeState {


    module:
        "RUNTIME_HEALING_EXECUTION_GOVERNANCE_BRIDGE";


    status:
        RuntimeHealingExecutionGovernanceBridgeStatus;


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