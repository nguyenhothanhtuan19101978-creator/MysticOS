/**
 * MCK-AUTO-018.4
 *
 * Development Learning Evidence Contract v0.1
 *
 * Defines evidence supporting
 * learned development knowledge.
 *
 * Responsibility:
 * - Preserve learning traceability
 * - Link evidence to patterns
 *
 * Non-responsibility:
 * - No execution
 * - No governance decision
 */

export type DevelopmentLearningEvidenceType =
  | "memory"
  | "commit"
  | "test"
  | "build"
  | "runtime"
  | "architecture";

export interface DevelopmentLearningEvidence {
  id: string;

  type: DevelopmentLearningEvidenceType;

  source: string;

  summary: string;

  confidence?: number;
}