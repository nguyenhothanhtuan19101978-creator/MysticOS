/**
 * MCK-BRIDGE-002.3.3
 * Governance Approval Context
 */


import type {
    GovernanceStateDecisionResult
} from "../decision/GovernanceStateDecisionResult";


export interface GovernanceApprovalContext {


    approvalId:
        string;


    decision:
        GovernanceStateDecisionResult;


    requestedExecution:
        string;


    requestedBy:
        string;


    timestamp:
        string;

}