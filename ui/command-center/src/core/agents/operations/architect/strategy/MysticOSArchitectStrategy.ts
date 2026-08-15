export type MysticOSArchitectStrategyConfidence =
    | "CANDIDATE"
    | "EMERGING"
    | "ESTABLISHED";

export interface MysticOSArchitectCycleEvidence {

    cycleId:string;

    planId:string;

    outcome:
        "SUCCESS"
        | "PARTIAL"
        | "FAILED";

    realityAlignment:number;

    capabilities:string[];

    lessons:string[];

    reusablePatterns:string[];

    createdAt:number;

}

export interface MysticOSArchitectStrategy {

    strategyId:string;

    signature:string;

    capabilities:string[];

    supportingCycles:string[];

    successCount:number;

    partialCount:number;

    failedCount:number;

    averageAlignment:number;

    confidence:
        MysticOSArchitectStrategyConfidence;

    reusable:boolean;

    evidenceCount:number;

    createdAt:number;

    updatedAt:number;

}
