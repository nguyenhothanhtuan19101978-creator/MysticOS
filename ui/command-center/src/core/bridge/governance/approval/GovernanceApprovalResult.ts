/**
 * MCK-BRIDGE-002.3.3
 * Governance Approval Result
 */


export type GovernanceApprovalStatus =
    | "APPROVED"
    | "DENIED"
    | "PENDING";


export interface GovernanceApprovalResult {


    approvalId:
        string;


    status:
        GovernanceApprovalStatus;


    reason:
        string;


    timestamp:
        string;

}