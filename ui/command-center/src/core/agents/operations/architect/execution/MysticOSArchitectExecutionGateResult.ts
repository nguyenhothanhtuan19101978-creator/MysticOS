import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectGovernancePreflightResult
} from "../validation/MysticOSArchitectGovernancePreflight";

export type MysticOSArchitectExecutionDecision =
    | "EXECUTE"
    | "BLOCK"
    | "REVIEW";

export interface MysticOSArchitectExecutionGateResult {

    planId:string;

    decision:
        MysticOSArchitectExecutionDecision;

    authorized:boolean;

    executableSteps:string[];

    blockedSteps:string[];

    reason:string;

    preflight:
        MysticOSArchitectGovernancePreflightResult;

}

export interface MysticOSArchitectExecutionReceipt {

    receiptId:string;

    planId:string;

    executedSteps:string[];

    executionStartedAt:number;

    executionCompletedAt:number;

    successful:boolean;

}
