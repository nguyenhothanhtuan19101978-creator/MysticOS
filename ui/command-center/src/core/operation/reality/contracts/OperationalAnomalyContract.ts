export type OperationalAnomalySeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH";


export type OperationalAnomalyType =
    | "DEPARTURE_DELAY"
    | "UNEXPECTED_ROUTE_CHANGE"
    | "ASSIGNMENT_ANOMALY"
    | "FREQUENCY_CHANGE"
    | "UNKNOWN";



export interface OperationalAnomaly {


    anomalyId:string;


    routeId:string;


    type:
        OperationalAnomalyType;


    severity:
        OperationalAnomalySeverity;


    description:string;


    confidence:number;


    evidence:string;


    detectedAt:string;

}
