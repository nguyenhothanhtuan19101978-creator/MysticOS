export type MCKAgentLoopStatus =
    | "IDLE"
    | "RUNNING"
    | "WAITING"
    | "COMPLETED"
    | "FAILED";


export interface MCKAgentLoopContext {


    sessionId:
        string;


    currentTaskId:
        string;


    mckId:
        string;


    status:
        MCKAgentLoopStatus;


    timestamp:
        number;

}



export interface MCKAgentLoopResult {


    executed:
        boolean;


    nextAction:
        string;


    status:
        MCKAgentLoopStatus;


    timestamp:
        number;

}