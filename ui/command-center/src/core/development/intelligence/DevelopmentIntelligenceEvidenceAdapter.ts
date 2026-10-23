/**
 * MCK-AUTO-020.4
 *
 * Development Intelligence Evidence Adapter v0.1
 *
 * Converts intelligence insight into
 * traceable evidence records.
 */

import type {
  DevelopmentIntelligenceInsight,
} from "./DevelopmentIntelligenceOrchestratorContract";

import type {
  DevelopmentIntelligenceEvidence,
} from "./DevelopmentIntelligenceEvidenceContract";


export class DevelopmentIntelligenceEvidenceAdapter {


  create(
    insight:
      DevelopmentIntelligenceInsight,

  ):
    DevelopmentIntelligenceEvidence {


    return {

      id:
        `evidence-${insight.id}`,

      insightId:
        insight.id,

      source:
        "DEVELOPMENT_INTELLIGENCE",

      type:
        "INSIGHT",

      summary:
        insight.summary,

      createdAt:
        new Date().toISOString(),
    };
  }
}