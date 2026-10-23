/**
 * MCK-AUTO-019.3
 *
 * Development Recommendation Validation Gate v0.1
 *
 * Validates recommendations before
 * becoming development intelligence insights.
 *
 * Responsibility:
 * - Validate governance state
 * - Produce validation result
 *
 * Non-responsibility:
 * - No execution
 * - No recommendation mutation
 */

import type {
  DevelopmentRecommendation,
} from "../learning/DevelopmentRecommendationContract";

import type {
  DevelopmentGovernanceDecision,
} from "./DevelopmentGovernanceContract";


export type DevelopmentRecommendationValidationStatus =
  | "approved"
  | "review"
  | "rejected";


export interface DevelopmentRecommendationValidationResult {

  id: string;

  recommendationId: string;

  status: DevelopmentRecommendationValidationStatus;

  reason: string;

  governance:
    DevelopmentGovernanceDecision;
}


export class DevelopmentRecommendationValidationGate {

  validate(
    recommendation:
      DevelopmentRecommendation,

    governance:
      DevelopmentGovernanceDecision,

  ):
    DevelopmentRecommendationValidationResult {

    return {

      id:
        `validation-${recommendation.id}`,

      recommendationId:
        recommendation.id,

      status:
        this.resolveStatus(
          governance,
        ),

      reason:
        governance.reason,

      governance,
    };
  }


  private resolveStatus(
    governance:
      DevelopmentGovernanceDecision,
  ):
    DevelopmentRecommendationValidationStatus {

    switch (
      governance.status
    ) {

      case "approved":
        return "approved";

      case "rejected":
        return "rejected";

      default:
        return "review";
    }
  }
}