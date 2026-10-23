/**
 * MCK-EYE-INTELLIGENCE-002.2.8
 *
 * Runtime Behavior Risk Classifier
 */

import {
  classifyRuntimeBehavior,
  type RuntimeBehaviorClassification,
} from "./RuntimeBehaviorRiskClassification";

import type { RuntimeBehaviorSemanticProfile } from "./RuntimeBehaviorSemanticProfile";

export class RuntimeBehaviorRiskClassifier {
  classify(
    profile: RuntimeBehaviorSemanticProfile,
  ): RuntimeBehaviorClassification {
    return classifyRuntimeBehavior(profile);
  }
}