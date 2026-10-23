export type ExecutionActionType =

    "ANALYZE" |
    "REFACTOR" |
    "FIX" |
    "OPTIMIZE";



export interface ExecutionRequestContract {


    executionId:

        string;



    taskId:

        string;



    action:

        ExecutionActionType;



    target:

        string;



    constraints:

        string[];



    requestedAt:

        number;
}