/**
 * MCK-AUTO-020.3
 *
 * Development Insight Runtime Adapter v0.1
 *
 * Converts intelligence insights into
 * runtime-readable surface state.
 *
 * Responsibility:
 * - Adapt insight output
 * - Preserve trace identity
 * - Provide runtime state
 *
 * Non-responsibility:
 * - No insight generation
 * - No governance mutation
 * - No execution
 */

import type {
  DevelopmentIntelligenceInsight,
} from "./DevelopmentIntelligenceOrchestratorContract";


export interface DevelopmentInsightRuntimeState {

  module: string;

  insightId: string;

  status: string;

  confidence: string;

  summary: string;
}


export class DevelopmentInsightRuntimeAdapter {


  adapt(
    insight:
      DevelopmentIntelligenceInsight,

  ):
    DevelopmentInsightRuntimeState {


    return {

      module:
        "DEVELOPMENT_INTELLIGENCE_RUNTIME",

      insightId:
        insight.id,

      status:
        "READY",

      confidence:
        insight.confidence,

      summary:
        insight.summary,
    };
  }
}