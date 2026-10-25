export type MCKAgentSessionStatus =
    | "CREATED"
    | "RUNNING"
    | "PAUSED"
    | "COMPLETED"
    | "FAILED";


export interface MCKAgentSession {


    sessionId:
        string;


    founderIntent:
        string;


    activeMCK:
        string;


    status:
        MCKAgentSessionStatus;


    createdAt:
        number;


    updatedAt:
        number;

}