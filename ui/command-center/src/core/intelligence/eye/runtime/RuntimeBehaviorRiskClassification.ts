/**
 * MCK-EYE-INTELLIGENCE-002.2.8
 *
 * Runtime Behavior Risk & Complexity Classification
 *
 * Purpose:
 * - Classify component runtime behavior semantics.
 * - Estimate behavioral complexity.
 * - Estimate observable runtime risk.
 *
 * Safety:
 * - Read-only.
 * - No runtime execution.
 * - No mutation.
 * - No Temple / Spatial / Reality coupling.
 */

import type { RuntimeBehaviorSemanticProfile } from "./RuntimeBehaviorSemanticProfile";

export type RuntimeBehaviorComplexity =
  | "MINIMAL"
  | "LOW"
  | "MODERATE"
  | "HIGH"
  | "VERY_HIGH";

export type RuntimeBehaviorRisk =
  | "LOW"
  | "GUARDED"
  | "ELEVATED"
  | "HIGH"
  | "CRITICAL";

export interface RuntimeBehaviorClassification {
  schemaVersion: "1.0";

  complexity: RuntimeBehaviorComplexity;
  risk: RuntimeBehaviorRisk;

  dimensions: {
    interaction: number;
    state: number;
    effects: number;
    async: number;
    commands: number;
    navigation: number;
    dependencies: number;
  };

  indicators: string[];

  summary: {
    complexityScore: number;
    riskScore: number;
    indicatorCount: number;
  };
}

export function classifyRuntimeBehavior(
  profile: RuntimeBehaviorSemanticProfile,
): RuntimeBehaviorClassification {
  const interaction = profile.interaction.count;
  const state =
    profile.state.readCount +
    profile.state.writeCount;
  const effects = profile.effects.count;
  const asyncOperations = profile.async.count;
  const commands = profile.commands.count;
  const navigation = profile.navigation.count;
  const dependencies = profile.dependencies.count;

  const complexityScore =
    interaction +
    state +
    effects * 2 +
    asyncOperations * 2 +
    commands * 2 +
    navigation * 2 +
    dependencies;

  const riskScore =
    effects * 2 +
    asyncOperations * 3 +
    commands * 3 +
    navigation * 3 +
    profile.state.writeCount * 2;

  const indicators: string[] = [];

  if (interaction > 0) {
    indicators.push("INTERACTIVE");
  }

  if (state > 0) {
    indicators.push("STATEFUL");
  }

  if (effects > 0) {
    indicators.push("EFFECT_DRIVEN");
  }

  if (asyncOperations > 0) {
    indicators.push("ASYNC_BEHAVIOR");
  }

  if (commands > 0) {
    indicators.push("COMMAND_DRIVEN");
  }

  if (navigation > 0) {
    indicators.push("NAVIGATION_DRIVEN");
  }

  if (dependencies > 5) {
    indicators.push("DEPENDENCY_HEAVY");
  }

  if (profile.state.writeCount > 3) {
    indicators.push("STATE_MUTATION_HEAVY");
  }

  if (asyncOperations > 3) {
    indicators.push("ASYNC_HEAVY");
  }

  if (commands > 2) {
    indicators.push("COMMAND_HEAVY");
  }

  if (navigation > 2) {
    indicators.push("NAVIGATION_HEAVY");
  }

  return {
    schemaVersion: "1.0",

    complexity: classifyComplexity(complexityScore),
    risk: classifyRisk(riskScore),

    dimensions: {
      interaction,
      state,
      effects,
      async: asyncOperations,
      commands,
      navigation,
      dependencies,
    },

    indicators,

    summary: {
      complexityScore,
      riskScore,
      indicatorCount: indicators.length,
    },
  };
}

function classifyComplexity(
  score: number,
): RuntimeBehaviorComplexity {
  if (score === 0) {
    return "MINIMAL";
  }

  if (score <= 3) {
    return "LOW";
  }

  if (score <= 8) {
    return "MODERATE";
  }

  if (score <= 15) {
    return "HIGH";
  }

  return "VERY_HIGH";
}

function classifyRisk(
  score: number,
): RuntimeBehaviorRisk {
  if (score === 0) {
    return "LOW";
  }

  if (score <= 3) {
    return "GUARDED";
  }

  if (score <= 8) {
    return "ELEVATED";
  }

  if (score <= 15) {
    return "HIGH";
  }

  return "CRITICAL";
}