/**
 * MCK-UI-SCREEN-001.3
 *
 * Context Surface Contract
 *
 * Canonical Context Reality Boundary
 *
 * Responsibilities:
 * - Defines Context Surface ownership
 * - Provides runtime defaults
 * - Maintains legacy factory compatibility
 * - Represents MysticOS World context
 */


// =========================================================
// SCHEMA
// =========================================================

export const CONTEXT_SURFACE_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;



export const CONTEXT_SURFACE_CONTRACT_ID =
  "MCK-UI-SCREEN-001.3";



// =========================================================
// LOCATION
// =========================================================


export const ContextLocationType =
{

  NONE:
    "NONE",

  SPACE:
    "SPACE",

  SCREEN:
    "SCREEN",

  PANEL:
    "PANEL",

  WORLD:
    "WORLD",

  REALITY:
    "REALITY",

} as const;


export type ContextLocationType =
 typeof ContextLocationType[keyof typeof ContextLocationType];




// =========================================================
// FOCUS
// =========================================================


export const ContextFocusType =
{

  NONE:
    "NONE",

  ELEMENT:
    "ELEMENT",

  OBJECT:
    "OBJECT",

  USER:
    "USER",

  COMMAND:
    "COMMAND",

  REALITY:
    "REALITY",

} as const;


export type ContextFocusType =
 typeof ContextFocusType[keyof typeof ContextFocusType];




// =========================================================
// INTERACTION
// =========================================================


export const ContextInteractionState =
{

  PASSIVE:
    "PASSIVE",

  ACTIVE:
    "ACTIVE",

  SELECTED:
    "SELECTED",

  COMMAND_EXECUTION:
    "COMMAND_EXECUTION",

} as const;


export type ContextInteractionState =
 typeof ContextInteractionState[keyof typeof ContextInteractionState];




// =========================================================
// VISIBILITY
// =========================================================


export const ContextVisibility =
{

  HIDDEN:
    "HIDDEN",

  SUBTLE:
    "SUBTLE",

  PARTIAL:
    "PARTIAL",

  VISIBLE:
    "VISIBLE",

} as const;


export type ContextVisibility =
 typeof ContextVisibility[keyof typeof ContextVisibility];




// =========================================================
// SOURCE
// =========================================================


export const ContextSource =
{

  SYSTEM:
    "SYSTEM",

  USER:
    "USER",

  REALITY:
    "REALITY",

  COMMAND:
    "COMMAND",

  INTELLIGENCE:
    "INTELLIGENCE",

} as const;



export type ContextSource =
 typeof ContextSource[keyof typeof ContextSource];



// =========================================================
// LOCATION CONTRACT
// =========================================================


export interface ContextLocationContract {

  type:
    ContextLocationType;


  source:
    ContextSource;


  label:
    string;


  id?:
    string;

}





export const DEFAULT_CONTEXT_LOCATION:
ContextLocationContract =
{

  type:
    ContextLocationType.WORLD,


  source:
    ContextSource.REALITY,


  label:
    "WORLD",


  id:
    "mysticos-world",

};





/**
 * Legacy compatible signature:
 *
 * createContextLocation(
 *   type,
 *   id,
 *   label,
 *   source
 * )
 */

export function createContextLocation(

  type:
    ContextLocationType | string =
      ContextLocationType.NONE,


  id:
    string =
      "context-location",


  label:
    string =
      "NONE",


  source:
    ContextSource | string =
      ContextSource.SYSTEM,

):
ContextLocationContract {


  const normalizedType =
    Object.values(ContextLocationType)
      .includes(
        type as ContextLocationType,
      )
      ? type as ContextLocationType
      : ContextLocationType.SPACE;



  const normalizedSource =
    Object.values(ContextSource)
      .includes(
        source as ContextSource,
      )
      ? source as ContextSource
      : ContextSource.SYSTEM;



  return {

    type:
      normalizedType,


    source:
      normalizedSource,


    label,


    id,

  };

}





// =========================================================
// FOCUS CONTRACT
// =========================================================


export interface ContextFocusContract {


  type:
    ContextFocusType;


  label:
    string | null;


  source:
    ContextSource | null;


  id:
    string | null;

}





export const DEFAULT_CONTEXT_FOCUS:
ContextFocusContract =
{

  type:
    ContextFocusType.NONE,


  label:
    null,


  source:
    null,


  id:
    null,

};





/**
 * Legacy compatible:
 *
 * createContextFocus(
 *   type,
 *   id,
 *   label,
 *   source
 * )
 */

export function createContextFocus(

  type:
    ContextFocusType =
      ContextFocusType.NONE,


  id:
    string | null =
      null,


  label:
    string | null =
      null,


  source:
    ContextSource =
      ContextSource.SYSTEM,

):
ContextFocusContract {


  return {

    type,


    id,


    label,


    source,

  };

}




export function createEmptyContextFocus():
ContextFocusContract {


  return {

    ...DEFAULT_CONTEXT_FOCUS,

  };

}





// =========================================================
// INTERACTION
// =========================================================


export interface ContextInteractionContract {

  state:
    ContextInteractionState;


  commandExecutionOwned:
    boolean;

}




export const DEFAULT_CONTEXT_INTERACTION:
ContextInteractionContract =
{

  state:
    ContextInteractionState.PASSIVE,


  commandExecutionOwned:
    false,

};





export function createContextInteraction(

  state:
    ContextInteractionState =
      ContextInteractionState.PASSIVE,


  commandExecutionOwned:
    boolean =
      false,

):
ContextInteractionContract {


  return {

    state,


    commandExecutionOwned,

  };

}





// =========================================================
// VISIBILITY
// =========================================================


export interface ContextVisibilityContract {

  visibility:
    ContextVisibility;


  visible:
    boolean;

}





export const DEFAULT_CONTEXT_VISIBILITY:
ContextVisibilityContract =
{

  visibility:
    ContextVisibility.SUBTLE,


  visible:
    true,

};





export function createContextVisibility(

  visibility:
    ContextVisibility =
      ContextVisibility.SUBTLE,


  visible:
    boolean =
      true,

):
ContextVisibilityContract {


  return {

    visibility,


    visible,

  };

}





// =========================================================
// CAPABILITY
// =========================================================


export interface ContextSurfaceCapabilityContract {


  canExecuteCommands:
    boolean;


  canObserveReality:
    boolean;


  canObservePresence:
    boolean;


  canResolveFocus:
    boolean;


  canProvideCommandContext:
    boolean;


  ownsRealityRenderer:
    boolean;


  ownsPresenceRenderer:
    boolean;


  ownsIntelligenceDecision:
    boolean;

}





export const DEFAULT_CONTEXT_CAPABILITY:
ContextSurfaceCapabilityContract =
{

  canExecuteCommands:
    false,


  canObserveReality:
    true,


  canObservePresence:
    true,


  canResolveFocus:
    true,


  canProvideCommandContext:
    true,


  ownsRealityRenderer:
    false,


  ownsPresenceRenderer:
    false,


  ownsIntelligenceDecision:
    false,

};




export const CONTEXT_SURFACE_CAPABILITIES:
ContextSurfaceCapabilityContract =
{
  ...DEFAULT_CONTEXT_CAPABILITY,
};





// =========================================================
// STATE
// =========================================================


export interface ContextSurfaceStateContract {

  location:
    ContextLocationContract;


  focus:
    ContextFocusContract;


  interaction:
    ContextInteractionContract;


  visibility:
    ContextVisibilityContract;

}





export const DEFAULT_CONTEXT_STATE:
ContextSurfaceStateContract =
{

  location:
    DEFAULT_CONTEXT_LOCATION,


  focus:
    DEFAULT_CONTEXT_FOCUS,


  interaction:
    DEFAULT_CONTEXT_INTERACTION,


  visibility:
    DEFAULT_CONTEXT_VISIBILITY,

};





export const DEFAULT_CONTEXT_SURFACE_STATE:
ContextSurfaceStateContract =
{

  ...DEFAULT_CONTEXT_STATE,

};





// =========================================================
// CONTRACT
// =========================================================


export const ContextSurfaceLayer =
{

  CONTEXT:
    "CONTEXT",

} as const;



export type ContextSurfaceLayer =
 typeof ContextSurfaceLayer[keyof typeof ContextSurfaceLayer];





export interface ContextSurfaceContract {


  id:
    string;


  schemaVersion:
    string;


  layer:
    ContextSurfaceLayer;


  required:
    boolean;


  capability:
    ContextSurfaceCapabilityContract;


  defaultState:
    ContextSurfaceStateContract;

}





export const CONTEXT_SURFACE_CONTRACT:
ContextSurfaceContract =
{

  id:
    CONTEXT_SURFACE_CONTRACT_ID,


  schemaVersion:
    CONTEXT_SURFACE_CONTRACT_SCHEMA_VERSION,


  layer:
    ContextSurfaceLayer.CONTEXT,


  required:
    true,


  capability:
    CONTEXT_SURFACE_CAPABILITIES,


  defaultState:
    DEFAULT_CONTEXT_SURFACE_STATE,

};





// =========================================================
// VALIDATION
// =========================================================


export function validateContextFocus(
  focus:
    ContextFocusContract,
):
boolean {


  if(
    focus.type === ContextFocusType.NONE
  ){

    return (

      focus.id === null &&

      focus.label === null

    );

  }


  return Boolean(
    focus.id,
  );

}





export function validateContextSurfaceCapabilities(

 capability:
  ContextSurfaceCapabilityContract =
    DEFAULT_CONTEXT_CAPABILITY,

):
boolean {


 return (

  capability.canObserveReality === true &&

  capability.canObservePresence === true &&

  capability.canResolveFocus === true &&

  capability.canProvideCommandContext === true &&

  capability.canExecuteCommands === false &&

  capability.ownsRealityRenderer === false &&

  capability.ownsPresenceRenderer === false &&

  capability.ownsIntelligenceDecision === false

 );

}





export function validateContextSurfaceState(

 state:
  ContextSurfaceStateContract =
    DEFAULT_CONTEXT_STATE,

):
boolean {


 return !!(

  state.location &&

  validateContextFocus(
    state.focus,
  ) &&

  state.interaction &&

  state.visibility

 );

}





export function validateContextSurfaceContract(

 contract:
  ContextSurfaceContract =
    CONTEXT_SURFACE_CONTRACT,

):
boolean {


 return (

  contract.id ===
    CONTEXT_SURFACE_CONTRACT_ID &&


  contract.schemaVersion ===
    CONTEXT_SURFACE_CONTRACT_SCHEMA_VERSION &&


  contract.layer ===
    ContextSurfaceLayer.CONTEXT &&


  contract.required === true &&


  validateContextSurfaceCapabilities(
    contract.capability,
  ) &&


  validateContextSurfaceState(
    contract.defaultState,
  )

 );

}





// =========================================================
// HELPERS
// =========================================================


export function contextOwnsRealityRenderer(
 capability:
  ContextSurfaceCapabilityContract =
    DEFAULT_CONTEXT_CAPABILITY,
):
boolean {

 return capability.ownsRealityRenderer;

}



export function contextOwnsPresenceRenderer(
 capability:
  ContextSurfaceCapabilityContract =
    DEFAULT_CONTEXT_CAPABILITY,
):
boolean {

 return capability.ownsPresenceRenderer;

}



export function canContextExecuteCommands(
 capability:
  ContextSurfaceCapabilityContract =
    DEFAULT_CONTEXT_CAPABILITY,
):
boolean {

 return capability.canExecuteCommands;

}