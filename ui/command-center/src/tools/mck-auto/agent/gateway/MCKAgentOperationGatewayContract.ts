export type MCKAgentOperationMode =

    | "START"

    | "RESUME"

    | "STATUS";



export interface MCKAgentOperationRequest {


    mode:

        MCKAgentOperationMode;


    sessionId:

        string;


    mckId:

        string;


    timestamp:

        number;

}



export interface MCKAgentOperationResponse {


    success:

        boolean;


    mode:

        MCKAgentOperationMode;


    state:

        string;


    message:

        string;


    timestamp:

        number;

}