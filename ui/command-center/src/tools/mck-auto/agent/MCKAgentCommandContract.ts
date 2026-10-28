export type MCKAgentCommand =
    | "START_MCK"
    | "RESUME_MCK"
    | "VALIDATE_MCK"
    | "EXECUTE_STEP"
    | "RECOVER_MCK"
    | "COMPLETE_MCK";


export interface MCKAgentCommandRequest {

    sessionId:
        string;


    command:
        MCKAgentCommand;


    mckId:
        string;


    timestamp:
        number;

}


export interface MCKAgentCommandResult {

    accepted:
        boolean;


    command:
        MCKAgentCommand;


    sessionId:
        string;


    timestamp:
        number;

}