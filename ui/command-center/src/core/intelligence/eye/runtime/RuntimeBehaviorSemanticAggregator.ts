/**
 * MCK-EYE-INTELLIGENCE-002.2.6
 *
 * Runtime Behavior Semantic Aggregator
 *
 * Converts RuntimeBehaviorSemanticModel into a
 * component-level RuntimeBehaviorSemanticProfile.
 */

import type { RuntimeBehaviorSemanticModel } from "./RuntimeBehaviorSemanticModel";
import {
  createRuntimeBehaviorSemanticProfile,
  type RuntimeBehaviorSemanticProfile,
} from "./RuntimeBehaviorSemanticProfile";

export class RuntimeBehaviorSemanticAggregator {
  aggregate(
    model: RuntimeBehaviorSemanticModel,
  ): RuntimeBehaviorSemanticProfile {
    return createRuntimeBehaviorSemanticProfile(model);
  }
}