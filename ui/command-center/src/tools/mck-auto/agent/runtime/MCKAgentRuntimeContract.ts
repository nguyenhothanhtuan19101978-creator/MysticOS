export type MCKAgentRuntimeStatus =
    | "IDLE"
    | "PLANNING"
    | "EXECUTING"
    | "VERIFYING"
    | "COMPLETED"
    | "FAILED";


export interface MCKAgentRuntimeContext {


    sessionId:
        string;


    mckId:
        string;


    currentStep:
        string;


    status:
        MCKAgentRuntimeStatus;


    timestamp:
        number;

}



export interface MCKAgentRuntimeResult {


    success:
        boolean;


    status:
        MCKAgentRuntimeStatus;


    nextStep:
        string;


    timestamp:
        number;

}