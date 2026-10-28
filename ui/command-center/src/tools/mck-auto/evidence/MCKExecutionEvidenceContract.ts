export type MCKEvidenceType =
    | "EXECUTION_START"
    | "EXECUTION_COMPLETE"
    | "GOVERNANCE_APPROVED"
    | "EXECUTION_FAILED";


export interface MCKExecutionEvidence {

    evidenceId:
        string;


    mckId:
        string;


    type:
        MCKEvidenceType;


    message:
        string;


    approved:
        boolean;


    timestamp:
        number;

}