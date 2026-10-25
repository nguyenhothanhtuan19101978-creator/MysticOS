import type { RealitySpatialIntelligenceEvidenceState } from "../contracts/RealitySpatialIntelligenceEvidenceState";

export class RealitySpatialIntelligenceEvidenceRuntime {
  observe(
    awareness: number,

    feedback: number,

    memory: number,
  ): RealitySpatialIntelligenceEvidenceState {
    const score = (awareness + feedback + memory) / 3;

    let state = "OBSERVING";

    if (score >= 0.8) {
      state = "CONFIRMED";
    } else if (score >= 0.5) {
      state = "ANALYZING";
    }

    return {
      evidenceId: "spatial-intelligence-awareness-evidence",

      awarenessLevel: awareness,

      evidenceScore: score,

      observationState: state,

      confidence: score,
    };
  }
}
