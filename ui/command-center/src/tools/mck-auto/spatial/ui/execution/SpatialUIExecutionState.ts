export interface SpatialUIExecutionState {


    executionId:
        string;


    status:
        "RUNNING"
        | "COMPLETED"
        | "FAILED";


    message:
        string;


    timestamp:
        number;

}