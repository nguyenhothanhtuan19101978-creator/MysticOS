/**
 * MCK-AUTO-018.3
 *
 * Development Recommendation Engine v0.1
 *
 * Converts learning patterns into
 * development guidance.
 */

import type {
  DevelopmentLearningPattern,
} from "./DevelopmentLearningPatternContract";

import type {
  DevelopmentRecommendation,
} from "./DevelopmentRecommendationContract";

export class DevelopmentRecommendationEngine {

  recommend(
    patterns: DevelopmentLearningPattern[],
  ): DevelopmentRecommendation[] {

    return patterns.map(
      (pattern) => ({
        id:
          `recommendation-${pattern.id}`,

        sourcePattern:
          pattern.id,

        recommendation:
          this.generateRecommendation(
            pattern,
          ),

        priority:
          pattern.occurrences > 3
            ? "high"
            : "medium",

        confidence:
          pattern.confidence,

        pattern,
      }),
    );
  }

  private generateRecommendation(
    pattern: DevelopmentLearningPattern,
  ): string {

    return (
      `Consider applying learned pattern: `
      + pattern.pattern
    );
  }
}