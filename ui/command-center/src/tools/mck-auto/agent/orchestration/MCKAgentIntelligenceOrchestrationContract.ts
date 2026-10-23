export interface MCKAgentOrchestrationRequest {


    sessionId:

        string;


    mckId:

        string;


    runtimeState:

        string;


    evidenceCount:

        number;


    timestamp:

        number;

}



export interface MCKAgentOrchestrationResult {


    insight:

        string;


    decision:

        string;


    plan:

        string;


    governance:

        string;


    approved:

        boolean;


    timestamp:

        number;

}