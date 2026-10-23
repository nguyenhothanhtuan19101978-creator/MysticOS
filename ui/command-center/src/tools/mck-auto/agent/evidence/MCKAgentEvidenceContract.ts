export type MCKEvidenceStatus =
    | "CREATED"
    | "VERIFIED"
    | "FAILED";


export interface MCKAgentEvidenceRecord {


    evidenceId:
        string;


    sessionId:
        string;


    mckId:
        string;


    action:
        string;


    status:
        MCKEvidenceStatus;


    timestamp:
        number;

}