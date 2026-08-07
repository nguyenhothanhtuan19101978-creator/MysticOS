/**
 * MCK-AUTO-019.2
 *
 * Development Confidence Governance Engine v0.1
 *
 * Evaluates learning confidence and creates
 * governance decisions.
 *
 * Responsibility:
 * - Evaluate confidence
 * - Create governance context
 *
 * Non-responsibility:
 * - No execution
 * - No policy mutation
 */

import type {
  DevelopmentLearningPattern,
} from "../learning/DevelopmentLearningPatternContract";

import type {
  DevelopmentGovernanceDecision,
} from "./DevelopmentGovernanceContract";

export class DevelopmentConfidenceGovernanceEngine {

  evaluate(
    pattern: DevelopmentLearningPattern,
  ): DevelopmentGovernanceDecision {

    const confidence =
      this.resolveConfidence(
        pattern,
      );

    return {

      id:
        `governance-${pattern.id}`,

      recommendationId:
        pattern.id,

      status:
        confidence === "verified"
          ? "approved"
          : "review",

      confidence,

      reason:
        `Confidence evaluated from ${pattern.occurrences} observations`,
    };
  }


  private resolveConfidence(
    pattern: DevelopmentLearningPattern,
  ):
    "low" |
    "medium" |
    "high" |
    "verified" {

    if (
      pattern.occurrences >= 5
    ) {
      return "verified";
    }


    if (
      pattern.occurrences >= 3
    ) {
      return "high";
    }


    if (
      pattern.occurrences >= 2
    ) {
      return "medium";
    }


    return "low";
  }
}