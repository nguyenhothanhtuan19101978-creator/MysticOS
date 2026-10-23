export interface SpatialUILearningDecision {


    action:
        "KEEP"
        | "IMPROVE"
        | "REPLACE";


    reason:
        string;


    priority:
        number;


    timestamp:
        number;

}