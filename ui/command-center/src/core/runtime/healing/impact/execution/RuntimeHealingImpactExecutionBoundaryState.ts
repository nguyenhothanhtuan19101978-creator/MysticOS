/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Execution Boundary State v1.0
 *
 * Purpose:
 * - Represent final execution boundary readiness
 * - Separate execution permission from real impact
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactExecutionBoundaryStatus =
    | "APPROVED"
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