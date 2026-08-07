/**
 * MCK-AUTO-022.3
 *
 * Development Learning Feedback Bridge v0.1
 *
 * Bridges feedback intelligence
 * into development learning pipeline.
 *
 * Responsibility:
 * - Transform feedback analysis
 * - Create learning candidate
 * - Preserve traceability
 *
 * Non-responsibility:
 * - No learning mutation
 * - No memory mutation
 * - No execution
 */

import type {
  DevelopmentFeedbackAnalysisResult
} from "./DevelopmentFeedbackAnalyzerEngine";


export interface DevelopmentLearningFeedbackContext {

  id: string;

  feedbackId: string;

  learningRequired: boolean;

  learningSignal: string;

  insight: string;

  confidence: string;

  createdAt: string;
}


export class DevelopmentLearningFeedbackBridge {


  createLearningContext(
    analysis: DevelopmentFeedbackAnalysisResult
  ): DevelopmentLearningFeedbackContext {

    return {

      id: `learning-feedback-${Date.now()}`,

      feedbackId:
        analysis.feedbackId,

      learningRequired:
        analysis.learningRequired,

      learningSignal:
        analysis.signal,

      insight:
        analysis.insight,

      confidence:
        analysis.confidence,

      createdAt:
        new Date().toISOString()
    };
  }
}