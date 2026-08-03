/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Execution Boundary State v1.0
 *
 * Purpose:
 * - Represent execution permission boundary state
 * - Separate governance decision from execution
 *
 * Boundary:
 * - Read only
 * - No execution
 * - No mutation
 * - No authority
 */


export type RuntimeHealingExecutionBoundaryStatus =
    | "PERMITTED"
    | "REVIEW_REQUIRED"
    | "DENIED";



export interface RuntimeHealingExecutionBoundaryState {


    module:
        "RUNTIME_HEALING_EXECUTION_BOUNDARY";


    status:
        RuntimeHealingExecutionBoundaryStatus;


    reason:
        string;


    evidenceId:
        string | null;


    confidence:
        number;


    readonly:
        true;


    checkedAt:
        number;
}