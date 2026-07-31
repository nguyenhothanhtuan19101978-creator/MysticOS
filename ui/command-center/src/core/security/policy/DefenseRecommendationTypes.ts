export type DefenseRecommendationAction =


    | "MONITOR"

    | "RESTRICT"

    | "ISOLATE"

    | "BLOCK";





export interface DefenseRecommendation {


    id:string;


    insightId:string;


    action:DefenseRecommendationAction;


    reason:string;


    confidence:number;


    createdAt:number;


}
