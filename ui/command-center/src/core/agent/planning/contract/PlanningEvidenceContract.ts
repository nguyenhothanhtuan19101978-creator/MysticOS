export interface PlanningEvidenceContract {

    planningId: string;

    goalId: string;

    strategyId: string;

    confidence: number;

    reasoningTrace: string[];

    timestamp: number;
}