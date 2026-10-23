import type { PlanningStrategyContract } from "../contract/PlanningStrategyContract";
import type { PlanningEvidenceContract } from "../contract/PlanningEvidenceContract";


export interface PlanningGovernanceContract {

    validatePlan(
        strategy: PlanningStrategyContract,
        evidence: PlanningEvidenceContract
    ): PlanningGovernanceResult;


    getGovernanceState():
        "READY" |
        "APPROVED" |
        "REJECTED";
}


export interface PlanningGovernanceResult {

    approved: boolean;

    confidence: number;

    reason: string;

    timestamp: number;
}