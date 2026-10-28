export type MCKAgentRecoveryAction =

    | "RESUME"

    | "RESTART"

    | "WAIT";



export interface MCKAgentRecoveryRequest {


    sessionId:

        string;


    mckId:

        string;


    failedState:

        string;


    timestamp:

        number;

}



export interface MCKAgentRecoveryResult {


    action:

        MCKAgentRecoveryAction;


    checkpointFound:

        boolean;


    message:

        string;


    timestamp:

        number;

}