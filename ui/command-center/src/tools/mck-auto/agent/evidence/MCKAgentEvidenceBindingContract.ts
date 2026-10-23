export interface MCKAgentEvidenceRequest {


    sessionId:
        string;


    mckId:
        string;


    step:
        string;


    executionId:
        string;


    result:
        string;


    timestamp:
        number;

}



export interface MCKAgentEvidenceResult {


    evidenceId:
        string;


    recorded:
        boolean;


    timestamp:
        number;

}