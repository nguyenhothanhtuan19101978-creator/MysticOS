/**
 * MCK-EYE-INTELLIGENCE-002.2
 *
 * Runtime Behavior Semantic Mapper
 *
 * Converts semantic runtime observations into a stable
 * RuntimeBehaviorSemanticModel.
 *
 * This mapper MUST remain observational.
 * It MUST NOT execute discovered expressions.
 */

import {
  createRuntimeBehaviorSemanticModel,
  type RuntimeBehavior,
  type RuntimeBehaviorSemanticModel,
} from "./RuntimeBehaviorSemanticModel";

export interface RuntimeBehaviorSemanticInput {
  componentName: string;
  sourceFile: string;
  behaviors: RuntimeBehavior[];
}

export class RuntimeBehaviorSemanticMapper {
  map(
    input: RuntimeBehaviorSemanticInput,
  ): RuntimeBehaviorSemanticModel {
    const normalizedBehaviors = input.behaviors.map((behavior) => ({
      ...behavior,
      location: behavior.location
        ? {
            ...behavior.location,
            line:
              behavior.location.line !== undefined
                ? Math.max(1, behavior.location.line)
                : undefined,
            column:
              behavior.location.column !== undefined
                ? Math.max(1, behavior.location.column)
                : undefined,
          }
        : undefined,
    }));

    return createRuntimeBehaviorSemanticModel(
      input.componentName,
      input.sourceFile,
      normalizedBehaviors,
    );
  }
}