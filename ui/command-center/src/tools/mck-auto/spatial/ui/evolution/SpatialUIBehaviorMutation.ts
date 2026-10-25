export interface SpatialUIBehaviorMutation {


    targetBehavior:
        string;


    mutationType:
        "OPTIMIZE"
        | "ADAPT"
        | "RESTRUCTURE";


    expectedImprovement:
        number;


    timestamp:
        number;

}