/**
 * MCK-AUTO-023.4
 *
 * Development Optimization Governance Gate v0.1
 *
 * Validates improvement strategies before exposure.
 */

import type {
  DevelopmentImprovementStrategy
} from "./DevelopmentImprovementStrategyEngine";


export type OptimizationGovernanceDecision =
  | "APPROVED"
  | "REVIEW_REQUIRED"
  | "REJECTED";


export interface DevelopmentOptimizationGovernanceResult {

  decision: OptimizationGovernanceDecision;

  strategyId: string;

  reason: string;

  evaluatedAt: string;
}


export class DevelopmentOptimizationGovernanceGate {


  evaluate(
    strategy: DevelopmentImprovementStrategy
  ): DevelopmentOptimizationGovernanceResult {


    if (!strategy.governanceRequired) {

      return {

        decision:
          "APPROVED",

        strategyId:
          strategy.id,

        reason:
          "Strategy does not require governance review",

        evaluatedAt:
          new Date().toISOString()
      };
    }


    if (
      strategy.objective.length === 0 ||
      strategy.strategy.length === 0
    ) {

      return {

        decision:
          "REJECTED",

        strategyId:
          strategy.id,

        reason:
          "Invalid improvement strategy definition",

        evaluatedAt:
          new Date().toISOString()
      };
    }


    return {

      decision:
        "REVIEW_REQUIRED",

      strategyId:
        strategy.id,

      reason:
        "Optimization strategy requires governance review",

      evaluatedAt:
        new Date().toISOString()
    };
  }
}