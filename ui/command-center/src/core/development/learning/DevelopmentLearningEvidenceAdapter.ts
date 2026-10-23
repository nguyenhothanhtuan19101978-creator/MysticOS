/**
 * MCK-AUTO-018.4
 *
 * Development Learning Evidence Adapter v0.1
 *
 * Bridges evidence into learning context.
 */

import type {
  DevelopmentLearningEvidence,
} from "./DevelopmentLearningEvidenceContract";

export interface DevelopmentLearningEvidenceContext {
  evidence: DevelopmentLearningEvidence[];

  confidence: number;
}

export class DevelopmentLearningEvidenceAdapter {

  attach(
    evidence: DevelopmentLearningEvidence[],
  ): DevelopmentLearningEvidenceContext {

    return {
      evidence,

      confidence:
        this.calculateConfidence(evidence),
    };
  }

  private calculateConfidence(
    evidence: DevelopmentLearningEvidence[],
  ): number {

    if (evidence.length === 0) {
      return 0;
    }

    return Math.min(
      evidence.length * 0.25,
      1,
    );
  }
}