import type {
    SpatialUIActionCommand
}
from "../action/SpatialUIActionCommand";


export interface SpatialUIExecutionCommand {


    action:
        SpatialUIActionCommand;


    executionId:
        string;


    timestamp:
        number;

}
