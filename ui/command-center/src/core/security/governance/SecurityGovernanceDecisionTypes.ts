import type {
    ThreatGovernanceReviewRequest
} from "./ThreatGovernanceReviewTypes";


export interface SecurityGovernanceDecisionScope {

    capability:
        string;

    resource:
        string;

}


export type SecurityDecisionStatus =
    | "APPROVED"
    | "REJECTED"
    | "DEFERRED";


export interface SecurityGovernanceDecision {

    id:
        string;

    reviewRequest:
        ThreatGovernanceReviewRequest;

    scope:
        SecurityGovernanceDecisionScope;

    status:
        SecurityDecisionStatus;

    rationale:
        string;

    decidedAt:
        number;

}