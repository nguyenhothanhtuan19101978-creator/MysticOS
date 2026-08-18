export interface RepairApprovalDecision {

  proposalId: string;


  status:
    | "PENDING"
    | "APPROVED"
    | "REJECTED";


  approvedBy:
    | "FOUNDER"
    | "ARCHITECT"
    | "SYSTEM";


  reason: string;

}