export interface OperationalPattern {


    patternId:string;


    routeId:string;


    patternType:string;


    confidence:number;


    evidenceCount:number;


}


export type OperationalPatternType =

    | "STABLE_OPERATION"

    | "DEPARTURE_DEVIATION"

    | "FREQUENT_DELAY"

    | "ROUTE_VARIANCE";
