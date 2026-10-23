export type ExecutionStatus =

    "PENDING" |
    "APPROVED" |
    "RUNNING" |
    "COMPLETED" |
    "FAILED";



export interface ExecutionResultContract {


    executionId:

        string;



    status:

        ExecutionStatus;



    output:

        string[];



    confidence:

        number;



    completedAt:

        number;
}