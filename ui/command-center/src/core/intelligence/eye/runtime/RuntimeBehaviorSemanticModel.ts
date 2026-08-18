/**
 * MCK-EYE-INTELLIGENCE-002.2
 *
 * Runtime Behavior Semantic Model
 *
 * Purpose:
 * - Represent runtime behavior discovered from a JSX/TSX semantic tree.
 * - Remain observational and side-effect free.
 * - Avoid coupling with Temple / Spatial / Reality runtime layers.
 */

export type RuntimeBehaviorKind =
  | "EVENT_HANDLER"
  | "STATE_READ"
  | "STATE_WRITE"
  | "EFFECT"
  | "ASYNC_OPERATION"
  | "COMMAND"
  | "NAVIGATION"
  | "DEPENDENCY";

export interface RuntimeBehaviorLocation {
  filePath: string;
  line?: number;
  column?: number;
}

export interface RuntimeBehaviorEvent {
  kind: "EVENT_HANDLER";
  name: string;
  handler: string;
  location?: RuntimeBehaviorLocation;
}

export interface RuntimeBehaviorState {
  kind: "STATE_READ" | "STATE_WRITE";
  name: string;
  operation: "READ" | "WRITE";
  location?: RuntimeBehaviorLocation;
}

export interface RuntimeBehaviorEffect {
  kind: "EFFECT";
  dependencies: string[];
  location?: RuntimeBehaviorLocation;
}

export interface RuntimeBehaviorAsyncOperation {
  kind: "ASYNC_OPERATION";
  name: string;
  operation: "PROMISE" | "ASYNC_FUNCTION" | "AWAIT";
  location?: RuntimeBehaviorLocation;
}

export interface RuntimeBehaviorCommand {
  kind: "COMMAND";
  name: string;
  expression: string;
  location?: RuntimeBehaviorLocation;
}

export interface RuntimeBehaviorNavigation {
  kind: "NAVIGATION";
  target: string;
  expression: string;
  location?: RuntimeBehaviorLocation;
}

export interface RuntimeBehaviorDependency {
  kind: "DEPENDENCY";
  name: string;
  source: string;
  location?: RuntimeBehaviorLocation;
}

export type RuntimeBehavior =
  | RuntimeBehaviorEvent
  | RuntimeBehaviorState
  | RuntimeBehaviorEffect
  | RuntimeBehaviorAsyncOperation
  | RuntimeBehaviorCommand
  | RuntimeBehaviorNavigation
  | RuntimeBehaviorDependency;

export interface RuntimeBehaviorSemanticModel {
  schemaVersion: "1.0";
  componentName: string;
  sourceFile: string;

  behaviors: RuntimeBehavior[];

  summary: {
    eventHandlers: number;
    stateReads: number;
    stateWrites: number;
    effects: number;
    asyncOperations: number;
    commands: number;
    navigations: number;
    dependencies: number;
  };
}

export function createRuntimeBehaviorSemanticModel(
  componentName: string,
  sourceFile: string,
  behaviors: RuntimeBehavior[],
): RuntimeBehaviorSemanticModel {
  return {
    schemaVersion: "1.0",
    componentName,
    sourceFile,
    behaviors,
    summary: {
      eventHandlers: behaviors.filter(
        (behavior) => behavior.kind === "EVENT_HANDLER",
      ).length,

      stateReads: behaviors.filter(
        (behavior) => behavior.kind === "STATE_READ",
      ).length,

      stateWrites: behaviors.filter(
        (behavior) => behavior.kind === "STATE_WRITE",
      ).length,

      effects: behaviors.filter(
        (behavior) => behavior.kind === "EFFECT",
      ).length,

      asyncOperations: behaviors.filter(
        (behavior) => behavior.kind === "ASYNC_OPERATION",
      ).length,

      commands: behaviors.filter(
        (behavior) => behavior.kind === "COMMAND",
      ).length,

      navigations: behaviors.filter(
        (behavior) => behavior.kind === "NAVIGATION",
      ).length,

      dependencies: behaviors.filter(
        (behavior) => behavior.kind === "DEPENDENCY",
      ).length,
    },
  };
}