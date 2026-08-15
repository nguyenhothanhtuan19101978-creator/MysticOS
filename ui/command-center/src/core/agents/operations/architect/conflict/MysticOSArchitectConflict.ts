export type MysticOSConflictType =
    | "EVIDENCE"
    | "ASSUMPTION"
    | "CAUSALITY"
    | "RISK"
    | "STRATEGY"
    | "OUTCOME";

export type MysticOSConflictSeverity =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export type MysticOSDissentStatus =
    | "OPEN"
    | "ACKNOWLEDGED"
    | "RESOLVED"
    | "ESCALATED";

export interface MysticOSArchitectConflict {

    conflictId:string;

    pairId:string;

    architectA:string;

    architectB:string;

    type:MysticOSConflictType;

    severity:MysticOSConflictSeverity;

    subject:string;

    positionA:string;

    positionB:string;

    evidenceIds:string[];

    status:MysticOSDissentStatus;

    resolution?:string;

    createdAt:number;

    sealed:boolean;

}
