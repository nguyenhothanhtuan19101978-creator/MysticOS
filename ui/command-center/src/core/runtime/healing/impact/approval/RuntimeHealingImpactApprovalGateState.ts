/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Approval Gate State v1.0
 *
 * Purpose:
 * - Represent approval gate state
 * - Separate authorization from execution
 *
 * Boundary:
 * - Read only
 * - No approval authority
 * - No impact execution
 * - No mutation
 */


export type RuntimeHealingImpactApprovalGateStatus =
    | "READY"
    | "WAITING_REVIEW"
    | "BLOCKED";



export interface RuntimeHealingImpactApprovalGateState {


    module:
        "RUNTIME_HEALING_IMPACT_APPROVAL_GATE";


    status:
        RuntimeHealingImpactApprovalGateStatus;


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