/**
 * MCK-BRIDGE-002.3.2
 * Governance State Decision Result
 */


export type GovernanceDecisionStatus =
    | "APPROVED"
    | "REJECTED"
    | "ESCALATED";


export interface GovernanceStateDecisionResult {


    decisionId:
        string;


    status:
        GovernanceDecisionStatus;


    reason:
        string;


    timestamp:
        string;

}