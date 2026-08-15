export type MysticOSArchitectStrategyLifecycleState =
    | "CANDIDATE"
    | "ACTIVE"
    | "DEGRADED"
    | "SUSPENDED"
    | "RETIRED";

export interface MysticOSArchitectStrategyHealthEvidence {

    strategyId:string;

    realityAlignment:number;

    outcome:
        "SUCCESS"
        | "PARTIAL"
        | "FAILED";

    consecutiveFailures:number;

    recentEvidenceCount:number;

    createdAt:number;

}

export interface MysticOSArchitectStrategyLifecycle {

    strategyId:string;

    state:
        MysticOSArchitectStrategyLifecycleState;

    healthScore:number;

    consecutiveFailures:number;

    totalEvidence:number;

    reason:string;

    updatedAt:number;

}
