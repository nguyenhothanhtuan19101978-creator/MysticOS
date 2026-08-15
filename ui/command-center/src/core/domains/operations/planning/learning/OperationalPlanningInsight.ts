export interface OperationalPlanningInsight {


    id:string;


    sourcePatternId:string;


    insightType:
    | "DELAY_RISK"
    | "RESOURCE_IMBALANCE"
    | "ROUTE_IMPROVEMENT"
    | "SCHEDULE_ADJUSTMENT";


    confidence:number;


}
