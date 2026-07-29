export type RecommendationPriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH";





export interface GovernanceRecommendation {


    id:string;



    decisionId:string;



    priority:

        RecommendationPriority;



    message:string;



    reason:string;



    timestamp:number;



}

