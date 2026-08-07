/**
 * MCK-AUTO-020.2
 *
 * Development Intelligence Pipeline Engine v0.1
 *
 * Coordinates development intelligence flow.
 *
 * Responsibility:
 * - Orchestrate intelligence context
 * - Produce insight output
 * - Preserve trace relationship
 *
 * Non-responsibility:
 * - No execution
 * - No governance override
 * - No autonomous mutation
 */

import type {
  DevelopmentIntelligenceOrchestratorContext,
  DevelopmentIntelligenceInsight,
} from "./DevelopmentIntelligenceOrchestratorContract";


export class DevelopmentIntelligencePipelineEngine {


  process(
    context:
      DevelopmentIntelligenceOrchestratorContext,

  ):
    DevelopmentIntelligenceInsight {


    const confidence =
      this.resolveConfidence(
        context,
      );


    return {

      id:
        `insight-${context.id}`,

      contextId:
        context.id,

      summary:
        this.buildSummary(
          context,
        ),

      confidence,
    };
  }


  private buildSummary(
    context:
      DevelopmentIntelligenceOrchestratorContext,

  ):
    string {

    return (
      `Development intelligence generated ` +
      `from ${context.memory.length} memory ` +
      `records, ${context.learning.length} learning ` +
      `patterns and ${context.governance.length} ` +
      `governance decisions`
    );
  }


  private resolveConfidence(
    context:
      DevelopmentIntelligenceOrchestratorContext,

  ):
    string {


    if (
      context.governance.some(
        item =>
          item.status === "approved",
      )
    ) {

      return "high";
    }


    if (
      context.learning.length > 0
    ) {

      return "medium";
    }


    return "low";
  }
}