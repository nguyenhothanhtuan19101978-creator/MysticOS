export type MysticOSPairReviewDecision =
    | "SUPPORT"
    | "CHALLENGE"
    | "REJECT";

export interface MysticOSArchitectPairEvolutionReview {

    reviewId:string;

    proposalId:string;

    reviewerId:string;

    decision:MysticOSPairReviewDecision;

    confidence:number;

    riskAssessment:number;

    objections:string[];

    supportingEvidenceIds:string[];

    createdAt:number;

    sealed:boolean;

}
