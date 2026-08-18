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

/**
 * Canonical layer identities.
 */
export enum RealityPresenceLayer {
  REALITY = "REALITY",
  PRESENCE = "PRESENCE",
}

/**
 * Reality surface roles.
 */
export enum RealitySurfaceRole {
  WORLD = "WORLD",
  SPATIAL_ENVIRONMENT = "SPATIAL_ENVIRONMENT",
  TEMPLE = "TEMPLE",
  ATMOSPHERE = "ATMOSPHERE",
}

/**
 * Presence surface roles.
 */
export enum PresenceSurfaceRole {
  AVATAR = "AVATAR",
  EYE = "EYE",
  ATTENTION = "ATTENTION",
  BEHAVIOR = "BEHAVIOR",
}

/**
 * Reality lifecycle.
 *
 * Reality exists independently from Presence.
 */
export enum RealityLifecycleState {
  UNINITIALIZED = "UNINITIALIZED",
  OPENING = "OPENING",
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  CLOSING = "CLOSING",
}

/**
 * Presence lifecycle.
 */
export enum PresenceLifecycleState {
  DORMANT = "DORMANT",
  AWAKENING = "AWAKENING",
  PRESENT = "PRESENT",
  FOCUSING = "FOCUSING",
  RESTING = "RESTING",
}

/**
 * Shared visual state.
 *
 * This is intentionally smaller than runtime behavior state.
 */
export enum RealityPresenceVisualState {
  IDLE = "IDLE",
  FOCUS = "FOCUS",
  ACTIVE = "ACTIVE",
  ALERT = "ALERT",
}

/**
 * Reality contract.
 */
export interface RealityLayerContract {
  readonly layer:
    RealityPresenceLayer.REALITY;

  readonly required: true;

  readonly independentFromPresence: true;

  readonly fullViewport: true;

  readonly roles:
    readonly RealitySurfaceRole[];
}

/**
 * Presence contract.
 */
export interface PresenceLayerContract {
  readonly layer:
    RealityPresenceLayer.PRESENCE;

  readonly required: true;

  readonly dependsOnRealityVisibility: true;

  readonly ownsRealityRenderer: false;

  readonly roles:
    readonly PresenceSurfaceRole[];
}

/**
 * Reality lifecycle contract.
 */
export interface RealityLifecycleContract {
  readonly state: RealityLifecycleState;

  readonly canRender: boolean;

  readonly canAcceptPresence: boolean;
}

/**
 * Presence lifecycle contract.
 */
export interface PresenceLifecycleContract {
  readonly state: PresenceLifecycleState;

  readonly canRender: boolean;

  readonly canObserveReality: boolean;
}

/**
 * Layer relationship contract.
 */
export interface RealityPresenceRelationshipContract {
  readonly reality:
    RealityPresenceLayer.REALITY;

  readonly presence:
    RealityPresenceLayer.PRESENCE;

  /**
   * Presence may observe Reality.
   */
  readonly presenceObservesReality: true;

  /**
   * Presence does not own Reality.
   */
  readonly presenceOwnsReality: false;

  /**
   * Reality can exist without Presence.
   */
  readonly realityRequiresPresence: false;

  /**
   * Presence is visually meaningful only
   * when Reality is available.
   */
  readonly presenceRequiresVisibleReality: true;
}

/**
 * Visual state contract.
 */
export interface RealityPresenceVisualContract {
  readonly state: RealityPresenceVisualState;

  readonly realityVisible: boolean;

  readonly presenceVisible: boolean;

  readonly presenceAttention:
    "LOW" | "MEDIUM" | "HIGH";
}

/**
 * Complete Reality / Presence layer contract.
 */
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

/**
 * Canonical Reality layer.
 */
export const REALITY_LAYER_CONTRACT:
  RealityLayerContract =
  {
    layer:
      RealityPresenceLayer.REALITY,

    required: true,

    independentFromPresence: true,

    fullViewport: true,

    roles: [
      RealitySurfaceRole.WORLD,
      RealitySurfaceRole.SPATIAL_ENVIRONMENT,
      RealitySurfaceRole.TEMPLE,
      RealitySurfaceRole.ATMOSPHERE,
    ],
  };

/**
 * Canonical Presence layer.
 */
export const PRESENCE_LAYER_CONTRACT:
  PresenceLayerContract =
  {
    layer:
      RealityPresenceLayer.PRESENCE,

    required: true,

    dependsOnRealityVisibility: true,

    ownsRealityRenderer: false,

    roles: [
      PresenceSurfaceRole.AVATAR,
      PresenceSurfaceRole.EYE,
      PresenceSurfaceRole.ATTENTION,
      PresenceSurfaceRole.BEHAVIOR,
    ],
  };

/**
 * Canonical layer relationship.
 */
export const REALITY_PRESENCE_RELATIONSHIP:
  RealityPresenceRelationshipContract =
  {
    reality:
      RealityPresenceLayer.REALITY,

    presence:
      RealityPresenceLayer.PRESENCE,

    presenceObservesReality: true,

    presenceOwnsReality: false,

    realityRequiresPresence: false,

    presenceRequiresVisibleReality: true,
  };

/**
 * Canonical visual states.
 */
export const REALITY_PRESENCE_VISUAL_STATES:
  readonly RealityPresenceVisualContract[] =
  [
    {
      state:
        RealityPresenceVisualState.IDLE,

      realityVisible: true,

      presenceVisible: true,

      presenceAttention: "LOW",
    },

    {
      state:
        RealityPresenceVisualState.FOCUS,

      realityVisible: true,

      presenceVisible: true,

      presenceAttention: "MEDIUM",
    },

    {
      state:
        RealityPresenceVisualState.ACTIVE,

      realityVisible: true,

      presenceVisible: true,

      presenceAttention: "HIGH",
    },

    {
      state:
        RealityPresenceVisualState.ALERT,

      realityVisible: true,

      presenceVisible: true,

      presenceAttention: "HIGH",
    },
  ];

/**
 * Canonical contract.
 */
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

/**
 * Find a visual state.
 */
export function getRealityPresenceVisualState(
  state: RealityPresenceVisualState,
): RealityPresenceVisualContract | undefined {
  return REALITY_PRESENCE_VISUAL_STATES.find(
    (entry) =>
      entry.state === state,
  );
}

/**
 * Validate Reality layer contract.
 */
export function validateRealityLayerContract(
  contract: RealityLayerContract,
): boolean {
  return (
    contract.layer ===
      RealityPresenceLayer.REALITY &&
    contract.required === true &&
    contract.independentFromPresence ===
      true &&
    contract.fullViewport === true &&
    contract.roles.length > 0
  );
}

/**
 * Validate Presence layer contract.
 */
export function validatePresenceLayerContract(
  contract: PresenceLayerContract,
): boolean {
  return (
    contract.layer ===
      RealityPresenceLayer.PRESENCE &&
    contract.required === true &&
    contract.dependsOnRealityVisibility ===
      true &&
    contract.ownsRealityRenderer ===
      false &&
    contract.roles.length > 0
  );
}

/**
 * Validate relationship boundary.
 */
export function validateRealityPresenceRelationship(
  contract:
    RealityPresenceRelationshipContract,
): boolean {
  return (
    contract.reality ===
      RealityPresenceLayer.REALITY &&
    contract.presence ===
      RealityPresenceLayer.PRESENCE &&
    contract.presenceObservesReality ===
      true &&
    contract.presenceOwnsReality ===
      false &&
    contract.realityRequiresPresence ===
      false &&
    contract.presenceRequiresVisibleReality ===
      true
  );
}

/**
 * Validate complete contract.
 */
export function validateRealityPresenceLayerContract(
  contract:
    RealityPresenceLayerContract,
): boolean {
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