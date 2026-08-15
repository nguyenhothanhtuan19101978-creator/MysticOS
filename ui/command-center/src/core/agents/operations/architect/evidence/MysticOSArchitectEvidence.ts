export type MysticOSEvidenceStatus =
    | "SUPPORTED"
    | "WEAK"
    | "CONTRADICTORY"
    | "STALE"
    | "INSUFFICIENT";

export interface MysticOSArchitectEvidence {

    evidenceId:string;

    sourceId:string;

    claim:string;

    observedValue:string;

    observedAt:number;

    confidence:number;

    status:MysticOSEvidenceStatus;

}

export interface MysticOSEvidenceExamination {

    examinationId:string;

    pairId:string;

    evidenceId:string;

    architectId:string;

    relevance:number;

    freshness:number;

    consistency:number;

    support:number;

    contradiction:number;

    reliability:number;

    conclusion:string;

    createdAt:number;

    sealed:boolean;

}
