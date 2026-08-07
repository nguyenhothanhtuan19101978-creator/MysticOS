/**
 * MCK-AUTO-022.4
 *
 * Development Memory Consolidation Adapter v0.1
 *
 * Bridges learning feedback into
 * development memory consolidation flow.
 *
 * Responsibility:
 * - Transform learning feedback
 * - Create memory candidate
 * - Preserve learning trace
 *
 * Non-responsibility:
 * - No direct memory write
 * - No retention decision
 * - No governance override
 */

import type {
  DevelopmentLearningFeedbackContext
} from "./DevelopmentLearningFeedbackBridge";


export interface DevelopmentMemoryConsolidationCandidate {

  id: string;

  sourceFeedbackId: string;

  learningSignal: string;

  memoryContent: string;

  confidence: string;

  createdAt: string;
}


export class DevelopmentMemoryConsolidationAdapter {


  createCandidate(
    context: DevelopmentLearningFeedbackContext
  ): DevelopmentMemoryConsolidationCandidate {

    return {

      id:
        `memory-candidate-${Date.now()}`,

      sourceFeedbackId:
        context.feedbackId,

      learningSignal:
        context.learningSignal,

      memoryContent:
        context.insight,

      confidence:
        context.confidence,

      createdAt:
        new Date().toISOString()
    };
  }
}