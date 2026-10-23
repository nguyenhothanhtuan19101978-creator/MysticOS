/**
 * MCK-AUTO-018.3
 *
 * Development Recommendation Contract v0.1
 *
 * Represents guidance generated from
 * learned development patterns.
 *
 * Responsibility:
 * - Describe recommendations
 * - Preserve confidence
 * - Link learning source
 *
 * Non-responsibility:
 * - No execution
 * - No governance authority
 */

import type {
  DevelopmentLearningPattern,
} from "./DevelopmentLearningPatternContract";

export type DevelopmentRecommendationPriority =
  | "low"
  | "medium"
  | "high";

export interface DevelopmentRecommendation {
  id: string;

  sourcePattern: string;

  recommendation: string;

  priority: DevelopmentRecommendationPriority;

  confidence: string;

  pattern?: DevelopmentLearningPattern;
}