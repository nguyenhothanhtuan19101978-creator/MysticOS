/**
 * MCK-AUTO-017.1
 *
 * Development Memory Contract v0.1
 *
 * Defines the foundational contract for MysticOS Development Memory Intelligence.
 *
 * Responsibility:
 * - Capture development history
 * - Preserve architectural decisions
 * - Store learned lessons
 * - Enable future intelligence analysis
 *
 * Non-responsibility:
 * - No persistence
 * - No inference
 * - No governance authority
 */

export type DevelopmentMemoryCategory =
  | "milestone"
  | "architecture"
  | "decision"
  | "implementation"
  | "bug_fix"
  | "integration"
  | "lesson"
  | "risk";

export type DevelopmentMemoryImpact =
  | "low"
  | "medium"
  | "high"
  | "critical";

export type DevelopmentMemoryConfidence =
  | "unknown"
  | "observed"
  | "validated"
  | "proven";

export type DevelopmentMemorySource =
  | "founder_intent"
  | "developer_action"
  | "system_observation"
  | "test_evidence"
  | "runtime_evidence";

export interface DevelopmentMemoryDecision {
  title: string;

  /**
   * Why this decision was made.
   */
  rationale: string;

  /**
   * Alternatives considered.
   */
  alternatives?: string[];

  /**
   * Expected architectural outcome.
   */
  expectedOutcome?: string;
}

export interface DevelopmentMemoryEvidence {
  id: string;

  type: string;

  reference?: string;

  summary: string;
}

export interface DevelopmentMemoryLesson {
  statement: string;

  /**
   * Reusable development knowledge.
   */
  reusable: boolean;

  /**
   * Future recommendation.
   */
  recommendation?: string;
}

export interface DevelopmentMemoryRecord {
  /**
   * Unique memory identity.
   */
  id: string;

  /**
   * Creation timestamp.
   */
  timestamp: string;

  /**
   * Related MCK milestone.
   */
  milestone?: string;

  /**
   * Memory classification.
   */
  category: DevelopmentMemoryCategory;

  /**
   * Origin of this memory.
   */
  source: DevelopmentMemorySource;

  /**
   * Human-readable event summary.
   */
  action: string;

  /**
   * Architectural decision context.
   */
  decision?: DevelopmentMemoryDecision;

  /**
   * Supporting evidence.
   */
  evidence?: DevelopmentMemoryEvidence[];

  /**
   * Learned knowledge extracted from event.
   */
  lesson?: DevelopmentMemoryLesson;

  /**
   * System impact estimation.
   */
  impact: DevelopmentMemoryImpact;

  /**
   * Confidence level.
   */
  confidence: DevelopmentMemoryConfidence;

  /**
   * Optional tags for future retrieval.
   */
  tags?: string[];
}