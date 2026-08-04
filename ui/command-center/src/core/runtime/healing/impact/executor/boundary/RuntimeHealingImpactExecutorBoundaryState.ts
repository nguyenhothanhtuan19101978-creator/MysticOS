/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Executor Boundary State v1.0
 *
 * Purpose:
 * - Represent controlled executor boundary state
 * - Separate execution permission from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No permission creation
 * - No mutation
 */


export type RuntimeHealingImpactExecutorBoundaryStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactExecutorBoundaryState {


    module:
        "RUNTIME_HEALING_IMPACT_EXECUTOR_BOUNDARY";


    status:
        RuntimeHealingImpactExecutorBoundaryStatus;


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