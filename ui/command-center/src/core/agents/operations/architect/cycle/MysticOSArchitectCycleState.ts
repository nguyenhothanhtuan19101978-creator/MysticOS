export type MysticOSArchitectCyclePhase =
    | "OBSERVE"
    | "INTERPRET"
    | "REASON"
    | "SELECT"
    | "PLAN"
    | "VALIDATE"
    | "GOVERN"
    | "EXECUTE"
    | "VERIFY"
    | "RECONCILE"
    | "LEARN"
    | "COMPLETE"
    | "HALTED";

export type MysticOSArchitectCycleStatus =
    | "RUNNING"
    | "COMPLETED"
    | "HALTED";

export interface MysticOSArchitectCycleState {

    cycleId:string;

    phase:
        MysticOSArchitectCyclePhase;

    status:
        MysticOSArchitectCycleStatus;

    planId?:string;

    governanceDecision?:
        "ALLOW"
        | "REVIEW"
        | "BLOCK";

    executionAuthorized:boolean;

    verificationStatus?:
        "VERIFIED"
        | "PARTIAL"
        | "FAILED";

    learningCompleted:boolean;

    haltReason?:string;

    startedAt:number;

    completedAt?:number;

}
