import type {

    ThreatGovernanceReviewRequest

}
from "./ThreatGovernanceReviewTypes";




export type SecurityDecisionStatus =


    | "APPROVED"

    | "REJECTED"

    | "DEFERRED";




export interface SecurityGovernanceDecision {


    id:string;


    reviewRequest:ThreatGovernanceReviewRequest;


    status:SecurityDecisionStatus;


    rationale:string;


    decidedAt:number;


}
