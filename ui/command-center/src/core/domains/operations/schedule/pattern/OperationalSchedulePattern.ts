export interface OperationalSchedulePattern {


    id:string;


    routeId:string;


    patternType:
    | "DELAY"
    | "TIME_VARIANCE"
    | "ROUTE_VARIANCE"
    | "RECURRING_CHANGE";


    frequency:number;


    confidence:number;


}
