/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Boundary State v1.0
 *
 * Purpose:
 * - Represent execution safety boundary state
 * - Separate execution permission from execution action
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No authorization creation
 * - No mutation
 */


export type RuntimeHealingImpactExecutionBoundaryStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactExecutionBoundaryState {


    module:
        "RUNTIME_HEALING_IMPACT_EXECUTION_BOUNDARY";


    status:
        RuntimeHealingImpactExecutionBoundaryStatus;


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