export interface SpatialUIRuntimeDecision {


    action:
        "RENDER"
        | "UPDATE"
        | "WAIT";


    confidence:
        number;


    reason:
        string;

}