import type {
  StrategicPlanContract
} from "./CivilizationStrategicPlanningContract";

export type StrategicPlanningGovernanceDecision =
  | "ALLOW"
  | "REVIEW"
  | "DENY";

export interface StrategicPlanningGovernanceResult {
  decision: StrategicPlanningGovernanceDecision;
  reason: string;
  evaluatedAt: number;
}

export class CivilizationStrategicPlanningGovernanceBoundary {

  evaluate(
    plan: StrategicPlanContract
  ): StrategicPlanningGovernanceResult {

    if (!plan.objective.objectiveId || !plan.objective.title) {
      return {
        decision: "DENY",
        reason: "Strategic objective is incomplete.",
        evaluatedAt: Date.now()
      };
    }

    if (plan.evidenceIds.length === 0) {
      return {
        decision: "REVIEW",
        reason: "Strategic plan has no supporting evidence.",
        evaluatedAt: Date.now()
      };
    }

    return {
      decision: "ALLOW",
      reason: "Strategic plan satisfies the planning governance boundary.",
      evaluatedAt: Date.now()
    };
  }
}
