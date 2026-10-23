export type SpatialFounderCommandType =
    | "focus"
    | "inspect"
    | "navigate";


export type SpatialFounderCommandState =
    | "accepted"
    | "executed"
    | "rejected";


export interface SpatialFounderCommandContract {


    commandId:
        string;


    commandType:
        SpatialFounderCommandType;


    target:
        string;


    state:
        SpatialFounderCommandState;


    confidence:
        number;

}
