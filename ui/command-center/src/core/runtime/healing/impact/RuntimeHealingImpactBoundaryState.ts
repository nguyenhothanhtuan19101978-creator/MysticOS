/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Boundary State v1.0
 *
 * Purpose:
 * - Represent final impact safety boundary
 * - Separate permission from real runtime change
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No governance authority
 * - No mutation
 */


export type RuntimeHealingImpactBoundaryStatus =
    | "APPROVED"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactBoundaryState {


    module:
        "RUNTIME_HEALING_IMPACT_BOUNDARY";


    status:
        RuntimeHealingImpactBoundaryStatus;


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