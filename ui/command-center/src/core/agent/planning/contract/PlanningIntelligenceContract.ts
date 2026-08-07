import type { PlanningGoalContract } from "./PlanningGoalContract";
import type { PlanningStrategyContract } from "./PlanningStrategyContract";
import type { PlanningEvidenceContract } from "./PlanningEvidenceContract";


export interface PlanningIntelligenceContract {

    createPlan(
        goal: PlanningGoalContract
    ): PlanningStrategyContract;


    evaluatePlan(
        strategy: PlanningStrategyContract
    ): PlanningEvidenceContract;


    getPlanningState(): "IDLE" | "PLANNING" | "COMPLETED" | "FAILED";
}