export type AutomationTaskStatus =

    | "PENDING"

    | "RUNNING"

    | "COMPLETED"

    | "FAILED";





export interface AutomationTask {


    id:string;



    name:string;



    status:

        AutomationTaskStatus;



    priority:number;



    createdAt:number;



}

