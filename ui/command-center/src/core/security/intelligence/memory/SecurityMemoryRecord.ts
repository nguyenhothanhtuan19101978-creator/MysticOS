// src/core/security/intelligence/memory/SecurityMemoryRecord.ts

export type SecurityMemoryOutcome =

    | "SAFE"
    | "BLOCKED"
    | "REVIEWED";


export interface SecurityMemoryRecord {


    id:string;


    sourceEventId:string;


    threatLevel:
        | "LOW"
        | "MEDIUM"
        | "HIGH";


    decisionStatus:
        | "APPROVED"
        | "REJECTED"
        | "DEFERRED";


    outcome:SecurityMemoryOutcome;


    timestamp:number;


}
