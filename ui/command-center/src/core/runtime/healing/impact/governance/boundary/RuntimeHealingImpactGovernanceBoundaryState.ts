/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Governance Boundary State v1.0
 *
 * Purpose:
 * - Represent governance safety boundary state
 * - Separate governance review from execution
 *
 * Boundary:
 * - Read only
 * - No impact execution
 * - No authorization creation
 * - No mutation
 */


export type RuntimeHealingImpactGovernanceBoundaryStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactGovernanceBoundaryState {


    module:
        "RUNTIME_HEALING_IMPACT_GOVERNANCE_BOUNDARY";


    status:
        RuntimeHealingImpactGovernanceBoundaryStatus;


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