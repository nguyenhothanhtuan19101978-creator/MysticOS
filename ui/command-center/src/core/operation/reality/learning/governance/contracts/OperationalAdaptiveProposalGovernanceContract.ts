export type OperationalAdaptiveGovernanceDecision =
    | "ALLOW"
    | "REVIEW"
    | "REJECT";


export interface OperationalAdaptiveProposalGovernanceDecision {


    decisionId:string;


    proposalId:string;


    routeId:string;


    decision:OperationalAdaptiveGovernanceDecision;


    confidence:number;


    reason:string;


    executionAuthorized:boolean;


}
