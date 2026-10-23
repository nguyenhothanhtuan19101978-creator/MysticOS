/**
 * MCK-UI-SCREEN-001.2
 *
 * Reality / Presence Layer Contract
 *
 * Establishes the architectural boundary between:
 *
 *   REALITY
 *       ↓
 *   PRESENCE
 *
 * Reality owns the spatial/world presentation.
 * Presence observes and expresses attention within that world.
 *
 * PRESENCE MUST NOT:
 * - own the Reality renderer
 * - mutate Reality state directly
 * - become the composition root
 * - contain command/business logic
 *
 * REALITY MUST NOT:
 * - depend on Presence implementation
 * - require Presence to render
 * - contain attention/behavior policy
 */


export const REALITY_PRESENCE_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;


export const REALITY_PRESENCE_CONTRACT_ID =
  "MCK-UI-SCREEN-001.2" as const;



// ============================================================
// LAYER IDENTITIES
// ============================================================


export const RealityPresenceLayer = {

  REALITY: "REALITY",

  PRESENCE: "PRESENCE",

} as const;


export type RealityPresenceLayer =
  typeof RealityPresenceLayer[keyof typeof RealityPresenceLayer];




// ============================================================
// REALITY ROLES
// ============================================================


export const RealitySurfaceRole = {

  WORLD: "WORLD",

  SPATIAL_ENVIRONMENT:
    "SPATIAL_ENVIRONMENT",

  TEMPLE:
    "TEMPLE",

  ATMOSPHERE:
    "ATMOSPHERE",

} as const;


export type RealitySurfaceRole =
  typeof RealitySurfaceRole[keyof typeof RealitySurfaceRole];




// ============================================================
// PRESENCE ROLES
// ============================================================


export const PresenceSurfaceRole = {

  AVATAR: "AVATAR",

  EYE: "EYE",

  ATTENTION: "ATTENTION",

  BEHAVIOR: "BEHAVIOR",

} as const;


export type PresenceSurfaceRole =
  typeof PresenceSurfaceRole[keyof typeof PresenceSurfaceRole];




// ============================================================
// LIFECYCLE
// ============================================================


export const RealityLifecycleState = {

  UNINITIALIZED:
    "UNINITIALIZED",

  OPENING:
    "OPENING",

  ACTIVE:
    "ACTIVE",

  SUSPENDED:
    "SUSPENDED",

  CLOSING:
    "CLOSING",

} as const;


export type RealityLifecycleState =
  typeof RealityLifecycleState[keyof typeof RealityLifecycleState];




export const PresenceLifecycleState = {

  DORMANT:
    "DORMANT",

  AWAKENING:
    "AWAKENING",

  PRESENT:
    "PRESENT",

  FOCUSING:
    "FOCUSING",

  RESTING:
    "RESTING",

} as const;


export type PresenceLifecycleState =
  typeof PresenceLifecycleState[keyof typeof PresenceLifecycleState];




// ============================================================
// VISUAL STATE
// ============================================================


export const RealityPresenceVisualState = {

  IDLE:
    "IDLE",

  FOCUS:
    "FOCUS",

  ACTIVE:
    "ACTIVE",

  ALERT:
    "ALERT",

} as const;


export type RealityPresenceVisualState =
  typeof RealityPresenceVisualState[keyof typeof RealityPresenceVisualState];




// ============================================================
// REALITY CONTRACT
// ============================================================


export interface RealityLayerContract {

  readonly layer:
    typeof RealityPresenceLayer.REALITY;


  readonly required:
    boolean;


  readonly independentFromPresence:
    boolean;


  readonly fullViewport:
    boolean;


  readonly roles:
    readonly RealitySurfaceRole[];

}




// ============================================================
// PRESENCE CONTRACT
// ============================================================


export interface PresenceLayerContract {


  readonly layer:
    typeof RealityPresenceLayer.PRESENCE;


  readonly required:
    boolean;


  readonly dependsOnRealityVisibility:
    boolean;


  /**
   * Compatibility widening:
   *
   * Test contracts may intentionally create
   * invalid states.
   *
   * Canonical value remains false.
   */
  readonly ownsRealityRenderer:
    boolean;


  readonly roles:
    readonly PresenceSurfaceRole[];

}




// ============================================================
// REALITY LIFECYCLE CONTRACT
// ============================================================


export interface RealityLifecycleContract {

  readonly state:
    RealityLifecycleState;


  readonly canRender:
    boolean;


  readonly canAcceptPresence:
    boolean;

}




// ============================================================
// PRESENCE LIFECYCLE CONTRACT
// ============================================================


export interface PresenceLifecycleContract {

  readonly state:
    PresenceLifecycleState;


  readonly canRender:
    boolean;


  readonly canObserveReality:
    boolean;

}




// ============================================================
// RELATIONSHIP CONTRACT
// ============================================================


export interface RealityPresenceRelationshipContract {


  readonly reality:
    typeof RealityPresenceLayer.REALITY;


  readonly presence:
    typeof RealityPresenceLayer.PRESENCE;



  readonly presenceObservesReality:
    boolean;



  /**
   * Canonical:
   *
   * Presence does not own Reality.
   *
   * Type widened for invalid test scenarios.
   */
  readonly presenceOwnsReality:
    boolean;



  /**
   * Canonical:
   *
   * Reality exists without Presence.
   */
  readonly realityRequiresPresence:
    boolean;



  readonly presenceRequiresVisibleReality:
    boolean;

}




// ============================================================
// VISUAL CONTRACT
// ============================================================


export interface RealityPresenceVisualContract {


  readonly state:
    RealityPresenceVisualState;


  readonly realityVisible:
    boolean;


  readonly presenceVisible:
    boolean;


  readonly presenceAttention:
    "LOW" |
    "MEDIUM" |
    "HIGH";

}




// ============================================================
// COMPLETE CONTRACT
// ============================================================


export interface RealityPresenceLayerContract {


  readonly schemaVersion:
    typeof REALITY_PRESENCE_CONTRACT_SCHEMA_VERSION;


  readonly id:
    typeof REALITY_PRESENCE_CONTRACT_ID;



  readonly reality:
    RealityLayerContract;



  readonly presence:
    PresenceLayerContract;



  readonly relationship:
    RealityPresenceRelationshipContract;



  readonly visualStates:
    readonly RealityPresenceVisualContract[];

}
// ============================================================
// CANONICAL REALITY LAYER
// ============================================================


export const REALITY_LAYER_CONTRACT:
  RealityLayerContract =
{

  layer:
    RealityPresenceLayer.REALITY,


  required:
    true,


  independentFromPresence:
    true,


  fullViewport:
    true,


  roles:
    [

      RealitySurfaceRole.WORLD,

      RealitySurfaceRole.SPATIAL_ENVIRONMENT,

      RealitySurfaceRole.TEMPLE,

      RealitySurfaceRole.ATMOSPHERE,

    ],

};




// ============================================================
// CANONICAL PRESENCE LAYER
// ============================================================


export const PRESENCE_LAYER_CONTRACT:
  PresenceLayerContract =
{

  layer:
    RealityPresenceLayer.PRESENCE,


  required:
    true,


  dependsOnRealityVisibility:
    true,


  /**
   * Architectural truth:
   *
   * Presence observes Reality.
   * Presence never owns Reality renderer.
   */
  ownsRealityRenderer:
    false,


  roles:
    [

      PresenceSurfaceRole.AVATAR,

      PresenceSurfaceRole.EYE,

      PresenceSurfaceRole.ATTENTION,

      PresenceSurfaceRole.BEHAVIOR,

    ],

};




// ============================================================
// CANONICAL RELATIONSHIP
// ============================================================


export const REALITY_PRESENCE_RELATIONSHIP:
  RealityPresenceRelationshipContract =
{

  reality:
    RealityPresenceLayer.REALITY,


  presence:
    RealityPresenceLayer.PRESENCE,


  presenceObservesReality:
    true,


  presenceOwnsReality:
    false,


  realityRequiresPresence:
    false,


  presenceRequiresVisibleReality:
    true,

};




// ============================================================
// CANONICAL VISUAL STATES
// ============================================================


export const REALITY_PRESENCE_VISUAL_STATES:
  readonly RealityPresenceVisualContract[] =
[

  {

    state:
      RealityPresenceVisualState.IDLE,


    realityVisible:
      true,


    presenceVisible:
      true,


    presenceAttention:
      "LOW",

  },


  {

    state:
      RealityPresenceVisualState.FOCUS,


    realityVisible:
      true,


    presenceVisible:
      true,


    presenceAttention:
      "MEDIUM",

  },


  {

    state:
      RealityPresenceVisualState.ACTIVE,


    realityVisible:
      true,


    presenceVisible:
      true,


    presenceAttention:
      "HIGH",

  },


  {

    state:
      RealityPresenceVisualState.ALERT,


    realityVisible:
      true,


    presenceVisible:
      true,


    presenceAttention:
      "HIGH",

  },

];




// ============================================================
// CANONICAL CONTRACT
// ============================================================


export const REALITY_PRESENCE_LAYER_CONTRACT:
  RealityPresenceLayerContract =
{

  schemaVersion:
    REALITY_PRESENCE_CONTRACT_SCHEMA_VERSION,


  id:
    REALITY_PRESENCE_CONTRACT_ID,


  reality:
    REALITY_LAYER_CONTRACT,


  presence:
    PRESENCE_LAYER_CONTRACT,


  relationship:
    REALITY_PRESENCE_RELATIONSHIP,


  visualStates:
    REALITY_PRESENCE_VISUAL_STATES,

};




// ============================================================
// HELPERS
// ============================================================


export function getRealityPresenceVisualState(
  state:
    RealityPresenceVisualState,
):
  RealityPresenceVisualContract | undefined {

  return REALITY_PRESENCE_VISUAL_STATES.find(

    entry =>
      entry.state === state,

  );

}




// ============================================================
// VALIDATORS
// ============================================================


export function validateRealityLayerContract(
  contract:
    RealityLayerContract,
):
  boolean {

  return (

    contract.layer ===
      RealityPresenceLayer.REALITY

    &&

    contract.required === true

    &&

    contract.independentFromPresence === true

    &&

    contract.fullViewport === true

    &&

    contract.roles.length > 0

  );

}




export function validatePresenceLayerContract(
  contract:
    PresenceLayerContract,
):
  boolean {

  return (

    contract.layer ===
      RealityPresenceLayer.PRESENCE

    &&

    contract.required === true

    &&

    contract.dependsOnRealityVisibility === true

    &&

    /**
     * Critical boundary:
     *
     * Presence MUST NOT own Reality renderer.
     */
    contract.ownsRealityRenderer === false

    &&

    contract.roles.length > 0

  );

}




export function validateRealityPresenceRelationship(
  contract:
    RealityPresenceRelationshipContract,
):
  boolean {


  return (

    contract.reality ===
      RealityPresenceLayer.REALITY

    &&

    contract.presence ===
      RealityPresenceLayer.PRESENCE


    &&

    contract.presenceObservesReality === true


    &&

    contract.presenceOwnsReality === false


    &&

    contract.realityRequiresPresence === false


    &&

    contract.presenceRequiresVisibleReality === true

  );

}




export function validateRealityPresenceLayerContract(
  contract:
    RealityPresenceLayerContract,
):
  boolean {


  if (
    contract.schemaVersion !==
    REALITY_PRESENCE_CONTRACT_SCHEMA_VERSION
  ) {

    return false;

  }



  if (
    contract.id !==
    REALITY_PRESENCE_CONTRACT_ID
  ) {

    return false;

  }



  if (
    !validateRealityLayerContract(
      contract.reality,
    )
  ) {

    return false;

  }



  if (
    !validatePresenceLayerContract(
      contract.presence,
    )
  ) {

    return false;

  }



  if (
    !validateRealityPresenceRelationship(
      contract.relationship,
    )
  ) {

    return false;

  }



  if (
    contract.visualStates.length === 0
  ) {

    return false;

  }



  return true;

}




// ============================================================
// LEGACY COMPATIBILITY EXPORTS
// ============================================================


export const REALITY_PRESENCE_CONTRACT =
  REALITY_PRESENCE_LAYER_CONTRACT;



export function isRealityPresenceLayerContract(
  value:
    unknown,
):
  value is RealityPresenceLayerContract {

  if (
    value === null ||
    typeof value !== "object"
  ) {

    return false;

  }


  return validateRealityPresenceLayerContract(
    value as RealityPresenceLayerContract,
  );

}