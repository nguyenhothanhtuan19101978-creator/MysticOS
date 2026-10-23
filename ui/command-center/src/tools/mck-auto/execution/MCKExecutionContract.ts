export type MCKExecutionStage =
    | "PLANNED"
    | "EXECUTING"
    | "VALIDATING"
    | "COMPLETED"
    | "FAILED";



export interface MCKExecutionContract {


    id:
        string;



    name:
        string;



    stage:
        MCKExecutionStage;



    timestamp:
        number;


}