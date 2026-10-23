export type AutomationExecutionStatus =

    | "CREATED"

    | "RUNNING"

    | "COMPLETED"

    | "FAILED";





export interface AutomationExecution {


    id:string;



    planId:string;



    currentStep:number;



    status:

        AutomationExecutionStatus;



    timestamp:number;



}

