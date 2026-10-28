export type MCKDecisionAction =
    | "EXECUTE"
    | "DEFER"
    | "RECOVER"
    | "BLOCK";


export interface MCKDecisionContext {


    mckId:
        string;


    executionScore:
        number;


    governanceScore:
        number;


    evidenceScore:
        number;


    riskScore:
        number;


    timestamp:
        number;

}



export interface MCKDecisionResult {


    action:
        MCKDecisionAction;


    confidence:
        number;


    score:
        number;


    reason:
        string;


    timestamp:
        number;

}