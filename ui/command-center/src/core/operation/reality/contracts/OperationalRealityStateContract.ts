export type OperationalRealityStatus =
    | "STABLE"
    | "CHANGING"
    | "DEGRADED"
    | "UNKNOWN";


export interface OperationalRealityState {

    routeId:string;

    currentState:
        OperationalRealityStatus;


    scheduleHealth:number;

    assignmentHealth:number;

    patternConfidence:number;

    observedAt:string;
}
