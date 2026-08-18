/**
 * MCK-EYE-INTELLIGENCE-002.2.10
 *
 * Runtime Behavior Intelligence Profile
 *
 * Purpose:
 * - Unify runtime behavior semantics and classification.
 * - Provide a stable consumption boundary for higher Eye Intelligence layers.
 *
 * Architecture:
 *
 * RuntimeBehaviorSemanticProfile
 *          +
 * RuntimeBehaviorClassification
 *          ↓
 * RuntimeBehaviorIntelligenceProfile
 *
 * Safety:
 * - Read-only.
 * - No runtime execution.
 * - No mutation.
 * - No Temple / Spatial / Reality coupling.
 */

import type {
  RuntimeBehaviorClassification,
} from "./RuntimeBehaviorRiskClassification";

import type {
  RuntimeBehaviorSemanticProfile,
} from "./RuntimeBehaviorSemanticProfile";

export interface RuntimeBehaviorIntelligenceProfile {
  schemaVersion: "1.0";

  componentName: string;
  sourceFile: string;

  semantics: RuntimeBehaviorSemanticProfile;

  classification: RuntimeBehaviorClassification;

  intelligence: {
    behaviorDensity: number;

    hasInteraction: boolean;
    hasState: boolean;
    hasEffects: boolean;
    hasAsync: boolean;
    hasCommands: boolean;
    hasNavigation: boolean;
    hasDependencies: boolean;

    dominantDimensions: string[];
  };
}

export function createRuntimeBehaviorIntelligenceProfile(
  semantics: RuntimeBehaviorSemanticProfile,
  classification: RuntimeBehaviorClassification,
): RuntimeBehaviorIntelligenceProfile {
  const dimensions = classification.dimensions;

  const activeDimensions = Object.entries(
    dimensions,
  )
    .filter(([, value]) => value > 0)
    .map(([name]) => name);

  const maxDimensionValue = Math.max(
    ...Object.values(dimensions),
    0,
  );

  const dominantDimensions =
    maxDimensionValue === 0
      ? []
      : Object.entries(dimensions)
          .filter(
            ([, value]) =>
              value === maxDimensionValue,
          )
          .map(([name]) => name);

  const behaviorDensity =
    semantics.totals.behaviors === 0
      ? 0
      : semantics.totals.behaviors /
        Math.max(
          semantics.totals.categories,
          1,
        );

  return {
    schemaVersion: "1.0",

    componentName: semantics.componentName,
    sourceFile: semantics.sourceFile,

    semantics,

    classification,

    intelligence: {
      behaviorDensity,

      hasInteraction: dimensions.interaction > 0,
      hasState: dimensions.state > 0,
      hasEffects: dimensions.effects > 0,
      hasAsync: dimensions.async > 0,
      hasCommands: dimensions.commands > 0,
      hasNavigation: dimensions.navigation > 0,
      hasDependencies:
        dimensions.dependencies > 0,

      dominantDimensions,
    },
  };
}