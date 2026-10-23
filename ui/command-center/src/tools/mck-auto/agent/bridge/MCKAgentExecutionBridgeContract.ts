export interface MCKExecutionBridgeRequest {

    sessionId:
        string;


    mckId:
        string;


    step:
        string;


    timestamp:
        number;

}



export interface MCKExecutionBridgeResult {

    accepted:
        boolean;


    executed:
        boolean;


    mckId:
        string;


    step:
        string;


    evidenceId:
        string;


    timestamp:
        number;

}