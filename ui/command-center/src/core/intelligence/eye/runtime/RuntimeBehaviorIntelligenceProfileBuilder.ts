/**
 * MCK-EYE-INTELLIGENCE-002.2.10
 *
 * Runtime Behavior Intelligence Profile Builder
 *
 * Combines:
 * - Semantic aggregation
 * - Risk / complexity classification
 *
 * into one stable Eye Intelligence profile.
 */

import {
  RuntimeBehaviorSemanticAggregator,
} from "./RuntimeBehaviorSemanticAggregator";

import {
  RuntimeBehaviorRiskClassifier,
} from "./RuntimeBehaviorRiskClassifier";

import {
  createRuntimeBehaviorIntelligenceProfile,
  type RuntimeBehaviorIntelligenceProfile,
} from "./RuntimeBehaviorIntelligenceProfile";

import type {
  RuntimeBehaviorSemanticModel,
} from "./RuntimeBehaviorSemanticModel";

export class RuntimeBehaviorIntelligenceProfileBuilder {
  private readonly semanticAggregator =
    new RuntimeBehaviorSemanticAggregator();

  private readonly riskClassifier =
    new RuntimeBehaviorRiskClassifier();

  build(
    model: RuntimeBehaviorSemanticModel,
  ): RuntimeBehaviorIntelligenceProfile {
    const semantics =
      this.semanticAggregator.aggregate(model);

    const classification =
      this.riskClassifier.classify(semantics);

    return createRuntimeBehaviorIntelligenceProfile(
      semantics,
      classification,
    );
  }
}