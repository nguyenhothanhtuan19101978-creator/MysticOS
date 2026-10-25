export interface SpatialUIRuntimeState {


    status:
        "INITIALIZING"
        | "READY"
        | "ACTIVE"
        | "FAILED";


    connectedSurface:
        string;


    lastUpdate:
        number;

}