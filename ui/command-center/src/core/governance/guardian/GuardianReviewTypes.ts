export type GuardianRiskLevel =

    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";




export type GuardianRecommendation =

    | "APPROVE"
    | "REQUEST_REVIEW"
    | "REJECT_PROPOSAL";




export interface GuardianReviewRequest {


    id:string;


    source:string;


    description:string;


    evidence?:string[];


    timestamp:number;


}




export interface GuardianReviewResult {


    requestId:string;


    risk:GuardianRiskLevel;


    recommendation:GuardianRecommendation;


    reason:string;


    evidence:string[];


    timestamp:number;


}
