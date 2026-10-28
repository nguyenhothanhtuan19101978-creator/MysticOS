export type MCKRecoveryAction =
    | "NONE"
    | "ROLLBACK"
    | "RETRY";


export interface MCKAgentRecoveryRequest {


    mckId:
        string;


    executionId:
        string;


    failureReason:
        string;


    checkpointId:
        string;


    timestamp:
        number;

}



export interface MCKAgentRecoveryResult {


    recovered:
        boolean;


    action:
        MCKRecoveryAction;


    checkpointRestored:
        string;


    timestamp:
        number;

}