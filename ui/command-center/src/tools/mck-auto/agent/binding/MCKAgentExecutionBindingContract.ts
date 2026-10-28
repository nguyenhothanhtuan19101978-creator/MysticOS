export interface MCKAgentExecutionRequest {


    sessionId:
        string;


    mckId:
        string;


    step:
        string;


    timestamp:
        number;

}



export interface MCKAgentExecutionBindingResult {


    executed:
        boolean;


    executionId:
        string;


    status:
        "SUCCESS" | "FAILED";


    timestamp:
        number;

}