/**
 * MCK-AUTO-018.5
 *
 * Development Learning Command Handler v0.1
 */

import type {
  DevelopmentLearningCommand,
  DevelopmentLearningCommandResult,
} from "./DevelopmentLearningCommandContract";

import {
  DevelopmentLearningEngine,
} from "./DevelopmentLearningEngine";

import {
  DevelopmentRecommendationEngine,
} from "./DevelopmentRecommendationEngine";

export class DevelopmentLearningCommandHandler {

  constructor(
    private readonly learning:
      DevelopmentLearningEngine,

    private readonly recommendation:
      DevelopmentRecommendationEngine,
  ) {}

  execute(
    command: DevelopmentLearningCommand,
  ): DevelopmentLearningCommandResult {

    const patterns =
      this.learning.learn();

    const recommendations =
      this.recommendation.recommend(
        patterns,
      );

    switch(command.type) {

      case "patterns":
        return {
          success: true,
          command: command.type,
          payload: patterns,
        };

      case "recommendations":
        return {
          success: true,
          command: command.type,
          payload: recommendations,
        };

      case "confidence":
        return {
          success: true,
          command: command.type,
          payload:
            patterns.map(
              pattern => ({
                id: pattern.id,
                confidence:
                  pattern.confidence,
              }),
            ),
        };

      case "evidence":
        return {
          success: true,
          command: command.type,
          payload:
            "Learning evidence available through linked contexts",
        };
    }
  }
}