export type MysticOSArchitectReviewPosition =
    | "SUPPORT"
    | "OPPOSE"
    | "CONDITIONAL";

export interface MysticOSArchitectIndependentReview {

    reviewId:string;

    architectId:string;

    pairId:string;

    proposalId:string;

    scenarioId:string;

    position:MysticOSArchitectReviewPosition;

    confidence:number;

    strengths:string[];

    weaknesses:string[];

    risks:string[];

    counterArguments:string[];

    evidenceIds:string[];

    createdAt:number;

    sealed:boolean;

}
