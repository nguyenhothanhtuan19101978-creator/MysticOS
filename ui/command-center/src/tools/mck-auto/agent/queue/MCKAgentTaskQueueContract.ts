export type MCKAgentTaskStatus =
    | "PENDING"
    | "RUNNING"
    | "COMPLETED"
    | "FAILED";


export interface MCKAgentTask {


    taskId:
        string;


    mckId:
        string;


    step:
        string;


    priority:
        number;


    status:
        MCKAgentTaskStatus;


    createdAt:
        number;

}