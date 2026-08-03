/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Action Execution Boundary State v1.0
 *
 * Purpose:
 * - Represent final safety boundary before action
 * - Separate executor readiness from actual action
 *
 * Boundary:
 * - Read only
 * - No healing execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingActionExecutionBoundaryStatus =
    | "PERMITTED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingActionExecutionBoundaryState {


    module:
        "RUNTIME_HEALING_ACTION_EXECUTION_BOUNDARY";


    status:
        RuntimeHealingActionExecutionBoundaryStatus;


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