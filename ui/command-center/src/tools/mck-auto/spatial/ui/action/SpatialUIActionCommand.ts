export interface SpatialUIActionCommand {

    type:
        "OPTIMIZE"
        | "ADAPT"
        | "STABILIZE";


    priority:
        number;


    reason:
        string;


    timestamp:
        number;

}