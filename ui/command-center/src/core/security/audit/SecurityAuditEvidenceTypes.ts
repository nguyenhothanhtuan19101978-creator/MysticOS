export type SecurityAuditEvidenceType =


    | "THREAT_DETECTED"

    | "GOVERNANCE_DECISION"

    | "RESPONSE_CREATED"

    | "RUNTIME_EXECUTION"

    | "EXECUTION_RESULT";





export interface SecurityAuditEvidence {


    id:string;


    type:SecurityAuditEvidenceType;


    sourceId:string;


    message:string;


    createdAt:number;


}
