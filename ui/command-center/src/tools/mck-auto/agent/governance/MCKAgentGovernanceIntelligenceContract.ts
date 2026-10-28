export type MCKGovernanceDecision =

    | "APPROVED"

    | "REJECTED"

    | "REVIEW_REQUIRED";



export interface MCKGovernanceEvaluationRequest {


    planId:

        string;


    mckId:

        string;


    objective:

        string;


    confidence:

        number;


    timestamp:

        number;

}



export interface MCKGovernanceEvaluationResult {


    decision:

        MCKGovernanceDecision;


    evidenceId:

        string;


    reason:

        string;


    timestamp:

        number;

}