export type MCKRecoveryAction =
    | "RETRY"
    | "ROLLBACK"
    | "ABORT";


export interface MCKRecoveryRequest {


    mckId:
        string;


    failedStep:
        string;


    reason:
        string;


    timestamp:
        number;

}



export interface MCKRecoveryDecision {


    action:
        MCKRecoveryAction;


    approved:
        boolean;


    reason:
        string;


    timestamp:
        number;

}