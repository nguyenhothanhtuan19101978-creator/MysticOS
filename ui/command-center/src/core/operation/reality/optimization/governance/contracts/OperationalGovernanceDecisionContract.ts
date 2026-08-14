export interface OperationalGovernanceDecision {


    decisionId:string;


    routeId:string;


    decision:string;


    reason:string;


    requiresHumanApproval:boolean;


}


export type GovernanceDecisionType =

    | "ALLOW"

    | "REVIEW"

    | "REJECT";
