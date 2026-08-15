export interface OperationalPlanningRecommendation {


    id:string;


    sourceInsightId:string;


    recommendationType:
    | "SHIFT_TIME"
    | "CHANGE_RESOURCE"
    | "OPTIMIZE_ROUTE"
    | "MONITOR_ONLY";


    confidence:number;


    status:
    | "PROPOSED"
    | "REVIEWED"
    | "REJECTED";


}
