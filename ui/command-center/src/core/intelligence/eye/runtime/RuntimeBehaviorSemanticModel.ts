/**
 * MCK-EYE-INTELLIGENCE-002.2
 *
 * Runtime Behavior Semantic Model
 *
 * Stable contract between:
 * - AST extractor
 * - Semantic mapper
 * - Intelligence profile
 * - Aggregator
 *
 * Observation only.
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

  kind:
    | "STATE_READ"
    | "STATE_WRITE";

  name: string;

  operation:
    | "READ"
    | "WRITE";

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

  operation:
    | "PROMISE"
    | "ASYNC_FUNCTION"
    | "AWAIT";

  location?: RuntimeBehaviorLocation;

}



export interface RuntimeBehaviorCommand {

  kind: "COMMAND";

  name: string;

  expression: string;

  location?: RuntimeBehaviorLocation;

}



export interface RuntimeBehaviorNavigation {

  kind:"NAVIGATION";

  target:string;

  expression:string;

  /**
   * Optional source symbol.
   *
   * Added for AST observation compatibility.
   * Does not mutate runtime behavior.
   */
  source?:string;

  location?:RuntimeBehaviorLocation;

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



export interface RuntimeBehaviorSummary {

  eventHandlers:number;

  stateReads:number;

  stateWrites:number;

  effects:number;

  asyncOperations:number;

  commands:number;

  navigations:number;

  dependencies:number;

}



export interface RuntimeBehaviorSemanticModel {


  schemaVersion:"1.0";


  componentName:string;


  sourceFile:string;


  behaviors:RuntimeBehavior[];


  summary?:RuntimeBehaviorSummary;

}

export function normalizeRuntimeBehaviorSemanticModel(
  model: RuntimeBehaviorSemanticModel,
): RuntimeBehaviorSemanticModel {

  if (model.summary) {
    return model;
  }


  return createRuntimeBehaviorSemanticModel(
    model.componentName,
    model.sourceFile,
    model.behaviors,
  );

}


export function createRuntimeBehaviorSemanticModel(
  componentName:string,
  sourceFile:string,
  behaviors:RuntimeBehavior[],
):RuntimeBehaviorSemanticModel {


  return {

    schemaVersion:"1.0",

    componentName,

    sourceFile,

    behaviors,


    summary:{


      eventHandlers:
        behaviors.filter(
          b=>b.kind==="EVENT_HANDLER"
        ).length,


      stateReads:
        behaviors.filter(
          b=>b.kind==="STATE_READ"
        ).length,


      stateWrites:
        behaviors.filter(
          b=>b.kind==="STATE_WRITE"
        ).length,


      effects:
        behaviors.filter(
          b=>b.kind==="EFFECT"
        ).length,


      asyncOperations:
        behaviors.filter(
          b=>b.kind==="ASYNC_OPERATION"
        ).length,


      commands:
        behaviors.filter(
          b=>b.kind==="COMMAND"
        ).length,


      navigations:
        behaviors.filter(
          b=>b.kind==="NAVIGATION"
        ).length,


      dependencies:
        behaviors.filter(
          b=>b.kind==="DEPENDENCY"
        ).length,

    }

  };

}