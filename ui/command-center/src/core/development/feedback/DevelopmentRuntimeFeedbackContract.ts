/**
 * MCK-AUTO-022.1
 *
 * Development Runtime Feedback Contract v0.1
 *
 * Defines feedback data generated
 * from Runtime Intelligence observations.
 *
 * Responsibility:
 * - Represent feedback context
 * - Preserve observation trace
 * - Provide learning signal input
 *
 * Non-responsibility:
 * - No analysis
 * - No learning mutation
 * - No memory mutation
 */


export type DevelopmentFeedbackSignal =
  | "POSITIVE"
  | "NEUTRAL"
  | "NEGATIVE"
  | "IMPROVEMENT_REQUIRED";


export interface DevelopmentRuntimeFeedbackContext {

  id: string;

  source: string;

  observationId: string;

  observation: string;

  signal: DevelopmentFeedbackSignal;

  confidence: string;

  createdAt: string;
}


export interface DevelopmentFeedbackEvidence {

  id: string;

  feedbackId: string;

  evidence: string;

  timestamp: string;
}