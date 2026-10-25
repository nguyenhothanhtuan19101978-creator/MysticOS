export type MCKIntelligenceDecision =
    | "EXECUTE"
    | "WAIT"
    | "RECOVER"
    | "ABORT";


export interface MCKIntelligenceRequest {


    mckId:
        string;


    executionReady:
        boolean;


    governanceApproved:
        boolean;


    evidenceAvailable:
        boolean;


    failureDetected:
        boolean;


    timestamp:
        number;

}



export interface MCKIntelligenceResult {


    decision:
        MCKIntelligenceDecision;


    confidence:
        number;


    reason:
        string;


    timestamp:
        number;

}