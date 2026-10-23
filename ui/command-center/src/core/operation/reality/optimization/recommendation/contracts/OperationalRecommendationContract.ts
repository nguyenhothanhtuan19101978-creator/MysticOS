export interface OperationalRecommendation {


    recommendationId:string;


    routeId:string;


    recommendationType:string;


    confidence:number;


    evidence:string[];


}


export type OperationalRecommendationType =

    | "SCHEDULE_OPTIMIZATION"

    | "DELAY_RISK_WARNING"

    | "STABILITY_CONFIRMED"

    | "NO_ACTION_REQUIRED";
