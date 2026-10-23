export type OperationalForecastStatus =
    | "STABLE"
    | "WATCH"
    | "RISK";


export interface OperationalForecast {


    routeId:string;


    status:
        OperationalForecastStatus;


    confidence:number;


    expectedTrend:string;


    evidence:string;


    generatedAt:string;

}
