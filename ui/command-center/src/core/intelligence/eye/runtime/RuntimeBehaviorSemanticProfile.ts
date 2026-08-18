/**
 * MCK-EYE-INTELLIGENCE-002.2.6
 *
 * Runtime Behavior Semantic Profile
 *
 * Aggregates low-level runtime behavior observations
 * into a component-level semantic profile.
 *
 * This layer is observational and side-effect free.
 */

import type {
  RuntimeBehavior,
  RuntimeBehaviorSemanticModel,
} from "./RuntimeBehaviorSemanticModel";

export interface RuntimeInteractionProfile {
  eventHandlers: RuntimeBehavior[];
  count: number;
}

export interface RuntimeStateProfile {
  reads: RuntimeBehavior[];
  writes: RuntimeBehavior[];
  readCount: number;
  writeCount: number;
}

export interface RuntimeEffectProfile {
  effects: RuntimeBehavior[];
  count: number;
  dependencies: string[];
}

export interface RuntimeAsyncProfile {
  operations: RuntimeBehavior[];
  count: number;
}

export interface RuntimeCommandProfile {
  commands: RuntimeBehavior[];
  count: number;
}

export interface RuntimeNavigationProfile {
  navigations: RuntimeBehavior[];
  count: number;
}

export interface RuntimeDependencyProfile {
  dependencies: RuntimeBehavior[];
  count: number;
  sources: string[];
}

export interface RuntimeBehaviorSemanticProfile {
  schemaVersion: "1.0";

  componentName: string;
  sourceFile: string;

  interaction: RuntimeInteractionProfile;
  state: RuntimeStateProfile;
  effects: RuntimeEffectProfile;
  async: RuntimeAsyncProfile;
  commands: RuntimeCommandProfile;
  navigation: RuntimeNavigationProfile;
  dependencies: RuntimeDependencyProfile;

  totals: {
    behaviors: number;
    categories: number;
  };
}

export function createRuntimeBehaviorSemanticProfile(
  model: RuntimeBehaviorSemanticModel,
): RuntimeBehaviorSemanticProfile {
  const behaviors = model.behaviors;

  const eventHandlers = behaviors.filter(
    (behavior) => behavior.kind === "EVENT_HANDLER",
  );

  const stateReads = behaviors.filter(
    (behavior) => behavior.kind === "STATE_READ",
  );

  const stateWrites = behaviors.filter(
    (behavior) => behavior.kind === "STATE_WRITE",
  );

  const effects = behaviors.filter(
    (behavior) => behavior.kind === "EFFECT",
  );

  const asyncOperations = behaviors.filter(
    (behavior) => behavior.kind === "ASYNC_OPERATION",
  );

  const commands = behaviors.filter(
    (behavior) => behavior.kind === "COMMAND",
  );

  const navigations = behaviors.filter(
    (behavior) => behavior.kind === "NAVIGATION",
  );

  const dependencies = behaviors.filter(
    (behavior) => behavior.kind === "DEPENDENCY",
  );

  const effectDependencies = Array.from(
    new Set(
      effects.flatMap((behavior) =>
        behavior.kind === "EFFECT"
          ? behavior.dependencies
          : [],
      ),
    ),
  );

  const dependencySources = Array.from(
    new Set(
      dependencies
        .filter(
          (behavior): behavior is Extract<
            RuntimeBehavior,
            { kind: "DEPENDENCY" }
          > => behavior.kind === "DEPENDENCY",
        )
        .map((behavior) => behavior.name),
    ),
  );

  return {
    schemaVersion: "1.0",

    componentName: model.componentName,
    sourceFile: model.sourceFile,

    interaction: {
      eventHandlers,
      count: eventHandlers.length,
    },

    state: {
      reads: stateReads,
      writes: stateWrites,
      readCount: stateReads.length,
      writeCount: stateWrites.length,
    },

    effects: {
      effects,
      count: effects.length,
      dependencies: effectDependencies,
    },

    async: {
      operations: asyncOperations,
      count: asyncOperations.length,
    },

    commands: {
      commands,
      count: commands.length,
    },

    navigation: {
      navigations,
      count: navigations.length,
    },

    dependencies: {
      dependencies,
      count: dependencies.length,
      sources: dependencySources,
    },

    totals: {
      behaviors: behaviors.length,
      categories: [
        eventHandlers,
        stateReads,
        stateWrites,
        effects,
        asyncOperations,
        commands,
        navigations,
        dependencies,
      ].filter((category) => category.length > 0).length,
    },
  };
}