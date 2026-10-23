import type {
  StrategicPlanContract
} from "./CivilizationStrategicPlanningContract";

import type {
  DecisionRequest
} from "../../../core/agent/decision/contract/DecisionRequest";

export class CivilizationStrategicPlanningDecisionRequestAdapter {

  toDecisionRequest(
    plan: StrategicPlanContract,
    requester: string = "CIVILIZATION_STRATEGIC_PLANNING"
  ): DecisionRequest {

    return {
      decisionId: `DEC-${plan.planId}`,
      intent: plan.objective.description,
      requester,
      contextId: plan.context.civilizationId,
      priority: plan.objective.priority,
      timestamp: plan.updatedAt
    };
  }
}
