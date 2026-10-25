export type MCKRuntimeHealthStatus =
    | "HEALTHY"
    | "WARNING"
    | "CRITICAL";


export interface MCKRuntimeObservation {


    sessionId:
        string;


    mckId:
        string;


    executionState:
        string;


    healthStatus:
        MCKRuntimeHealthStatus;


    message:
        string;


    timestamp:
        number;

}