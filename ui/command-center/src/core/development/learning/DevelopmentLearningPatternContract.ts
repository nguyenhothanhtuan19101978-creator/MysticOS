/**
 * MCK-AUTO-018.1
 *
 * Development Learning Pattern Contract v0.1
 *
 * Defines learned development patterns
 * extracted from Development Memory.
 *
 * Responsibility:
 * - Represent learned patterns
 * - Preserve confidence
 * - Link learning with evidence
 *
 * Non-responsibility:
 * - No execution
 * - No governance authority
 * - No automatic decision
 */

export type DevelopmentLearningPatternType =
  | "architecture"
  | "integration"
  | "runtime"
  | "testing"
  | "workflow"
  | "risk";

export type DevelopmentLearningConfidence =
  | "discovered"
  | "observed"
  | "validated"
  | "proven";

export interface DevelopmentLearningEvidenceReference {
  id: string;

  type: string;

  source?: string;

  summary: string;
}

export interface DevelopmentLearningPattern {
  /**
   * Unique learning identity.
   */
  id: string;

  /**
   * Pattern classification.
   */
  type: DevelopmentLearningPatternType;

  /**
   * Condition that triggers this pattern.
   */
  trigger: string;

  /**
   * Learned behavior or observation.
   */
  pattern: string;

  /**
   * Number of observed occurrences.
   */
  occurrences: number;

  /**
   * Confidence derived from evidence.
   */
  confidence: DevelopmentLearningConfidence;

  /**
   * Supporting evidence.
   */
  evidence?: DevelopmentLearningEvidenceReference[];

  /**
   * Suggested future action.
   */
  recommendation?: string;
}