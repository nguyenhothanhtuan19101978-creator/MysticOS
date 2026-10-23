/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Pipeline State v1.0
 *
 * Purpose:
 * - Represent execution pipeline state
 * - Separate pipeline coordination from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactExecutionPipelineStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactExecutionPipelineState {


    module:
        "RUNTIME_HEALING_IMPACT_EXECUTION_PIPELINE";


    status:
        RuntimeHealingImpactExecutionPipelineStatus;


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