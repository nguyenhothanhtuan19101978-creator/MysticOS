export type MCKLoopAction =
    | "CONTINUE"
    | "WAIT"
    | "COMPLETE"
    | "RECOVER";


export interface MCKLoopContext {


    sessionId:
        string;


    mckId:
        string;


    currentStep:
        string;


    checkpointCompleted:
        boolean;


    executionHealthy:
        boolean;


    timestamp:
        number;

}



export interface MCKLoopDecision {


    action:
        MCKLoopAction;


    nextStep:
        string;


    reason:
        string;


    timestamp:
        number;

}