/**
 * MCK-UI-SCREEN-001.3
 *
 * Context Surface Contract
 *
 * Establishes the contextual awareness boundary of the
 * MysticOS Main Screen.
 *
 * CONTEXT answers:
 *
 *   - Where are we?
 *   - What surface is active?
 *   - What object is focused?
 *   - What is the current screen context?
 *
 * CONTEXT DOES NOT:
 *
 *   - render the Reality world
 *   - own Presence
 *   - execute commands
 *   - mutate domain state
 *   - make intelligence decisions
 *
 * Architectural position:
 *
 *   REALITY
 *      ↓
 *   PRESENCE
 *      ↓
 *   CONTEXT
 *      ↓
 *   COMMAND
 *      ↓
 *   INTELLIGENCE
 */

export const CONTEXT_SURFACE_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;

export const CONTEXT_SURFACE_CONTRACT_ID =
  "MCK-UI-SCREEN-001.3" as const;

/**
 * Context layer identity.
 */
export enum ContextSurfaceLayer {
  CONTEXT = "CONTEXT",
}

/**
 * Types of contextual location.
 */
export enum ContextLocationType {
  WORLD = "WORLD",
  SPACE = "SPACE",
  TEMPLE = "TEMPLE",
  PANEL = "PANEL",
  OBJECT = "OBJECT",
}

/**
 * Context focus types.
 */
export enum ContextFocusType {
  NONE = "NONE",
  SURFACE = "SURFACE",
  OBJECT = "OBJECT",
  COMMAND = "COMMAND",
  ENTITY = "ENTITY",
}

/**
 * Context interaction state.
 */
export enum ContextInteractionState {
  PASSIVE = "PASSIVE",
  OBSERVING = "OBSERVING",
  FOCUSED = "FOCUSED",
  INTERACTING = "INTERACTING",
}

/**
 * Context visibility.
 */
export enum ContextVisibility {
  HIDDEN = "HIDDEN",
  SUBTLE = "SUBTLE",
  VISIBLE = "VISIBLE",
  DOMINANT = "DOMINANT",
}

/**
 * Context source.
 *
 * Context may be derived from Reality, Presence,
 * or user interaction.
 */
export enum ContextSource {
  REALITY = "REALITY",
  PRESENCE = "PRESENCE",
  USER = "USER",
  SYSTEM = "SYSTEM",
}

/**
 * Context location contract.
 */
export interface ContextLocationContract {
  readonly type: ContextLocationType;

  readonly id: string;

  readonly label: string;

  readonly source: ContextSource;
}

/**
 * Context focus contract.
 */
export interface ContextFocusContract {
  readonly type: ContextFocusType;

  readonly id: string | null;

  readonly label: string | null;

  readonly source:
    | ContextSource
    | null;
}

/**
 * Context interaction contract.
 */
export interface ContextInteractionContract {
  readonly state:
    ContextInteractionState;

  /**
   * Context observes interaction.
   * It does not execute the command.
   */
  readonly commandExecutionOwned: false;
}

/**
 * Context visibility contract.
 */
export interface ContextVisibilityContract {
  readonly visibility:
    ContextVisibility;

  readonly visible: boolean;
}

/**
 * Main contextual state.
 */
export interface ContextSurfaceStateContract {
  readonly location:
    ContextLocationContract;

  readonly focus:
    ContextFocusContract;

  readonly interaction:
    ContextInteractionContract;

  readonly visibility:
    ContextVisibilityContract;
}

/**
 * Context capability boundary.
 */
export interface ContextSurfaceCapabilityContract {
  /**
   * Context may read Reality context.
   */
  readonly canObserveReality: true;

  /**
   * Context may observe Presence.
   */
  readonly canObservePresence: true;

  /**
   * Context may identify focused objects.
   */
  readonly canResolveFocus: true;

  /**
   * Context may expose context to Command.
   */
  readonly canProvideCommandContext: true;

  /**
   * Context cannot execute commands.
   */
  readonly canExecuteCommands: false;

  /**
   * Context cannot own Reality renderer.
   */
  readonly ownsRealityRenderer: false;

  /**
   * Context cannot own Presence renderer.
   */
  readonly ownsPresenceRenderer: false;

  /**
   * Context cannot make intelligence decisions.
   */
  readonly ownsIntelligenceDecision: false;
}

/**
 * Complete Context Surface Contract.
 */
export interface ContextSurfaceContract {
  readonly schemaVersion:
    typeof CONTEXT_SURFACE_CONTRACT_SCHEMA_VERSION;

  readonly id:
    typeof CONTEXT_SURFACE_CONTRACT_ID;

  readonly layer:
    ContextSurfaceLayer.CONTEXT;

  readonly required: true;

  readonly capability:
    ContextSurfaceCapabilityContract;

  readonly defaultState:
    ContextSurfaceStateContract;
}

/**
 * Canonical Context capabilities.
 */
export const CONTEXT_SURFACE_CAPABILITIES:
  ContextSurfaceCapabilityContract =
  {
    canObserveReality: true,

    canObservePresence: true,

    canResolveFocus: true,

    canProvideCommandContext: true,

    canExecuteCommands: false,

    ownsRealityRenderer: false,

    ownsPresenceRenderer: false,

    ownsIntelligenceDecision: false,
  };

/**
 * Canonical default location.
 */
export const DEFAULT_CONTEXT_LOCATION:
  ContextLocationContract =
  {
    type:
      ContextLocationType.WORLD,

    id:
      "mysticos-world",

    label:
      "MysticOS World",

    source:
      ContextSource.REALITY,
  };

/**
 * Canonical default focus.
 */
export const DEFAULT_CONTEXT_FOCUS:
  ContextFocusContract =
  {
    type:
      ContextFocusType.NONE,

    id: null,

    label: null,

    source: null,
  };

/**
 * Canonical default interaction state.
 */
export const DEFAULT_CONTEXT_INTERACTION:
  ContextInteractionContract =
  {
    state:
      ContextInteractionState.PASSIVE,

    commandExecutionOwned: false,
  };

/**
 * Canonical default visibility.
 */
export const DEFAULT_CONTEXT_VISIBILITY:
  ContextVisibilityContract =
  {
    visibility:
      ContextVisibility.SUBTLE,

    visible: true,
  };

/**
 * Canonical Context state.
 */
export const DEFAULT_CONTEXT_SURFACE_STATE:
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

/**
 * Canonical Context Surface Contract.
 */
export const CONTEXT_SURFACE_CONTRACT:
  ContextSurfaceContract =
  {
    schemaVersion:
      CONTEXT_SURFACE_CONTRACT_SCHEMA_VERSION,

    id:
      CONTEXT_SURFACE_CONTRACT_ID,

    layer:
      ContextSurfaceLayer.CONTEXT,

    required: true,

    capability:
      CONTEXT_SURFACE_CAPABILITIES,

    defaultState:
      DEFAULT_CONTEXT_SURFACE_STATE,
  };

/**
 * Create a contextual location.
 */
export function createContextLocation(
  type: ContextLocationType,
  id: string,
  label: string,
  source: ContextSource,
): ContextLocationContract {
  return {
    type,
    id,
    label,
    source,
  };
}

/**
 * Create a contextual focus.
 */
export function createContextFocus(
  type: ContextFocusType,
  id: string,
  label: string,
  source: ContextSource,
): ContextFocusContract {
  return {
    type,
    id,
    label,
    source,
  };
}

/**
 * Create an empty focus.
 */
export function createEmptyContextFocus():
  ContextFocusContract {
  return {
    type:
      ContextFocusType.NONE,

    id: null,

    label: null,

    source: null,
  };
}

/**
 * Resolve whether Context may execute commands.
 *
 * This is intentionally hard-coded as a contract invariant.
 */
export function canContextExecuteCommands():
  false {
  return false;
}

/**
 * Resolve whether Context owns Reality.
 */
export function contextOwnsRealityRenderer():
  false {
  return false;
}

/**
 * Resolve whether Context owns Presence.
 */
export function contextOwnsPresenceRenderer():
  false {
  return false;
}

/**
 * Validate Context capability boundary.
 */
export function validateContextSurfaceCapabilities(
  capability:
    ContextSurfaceCapabilityContract,
): boolean {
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

/**
 * Validate Context state.
 */
export function validateContextSurfaceState(
  state:
    ContextSurfaceStateContract,
): boolean {
  if (
    !state.location.id ||
    !state.location.label
  ) {
    return false;
  }

  if (
    state.focus.type ===
    ContextFocusType.NONE
  ) {
    if (
      state.focus.id !== null ||
      state.focus.label !== null
    ) {
      return false;
    }
  }

  if (
    state.interaction
      .commandExecutionOwned !== false
  ) {
    return false;
  }

  return true;
}

/**
 * Validate complete Context Surface Contract.
 */
export function validateContextSurfaceContract(
  contract:
    ContextSurfaceContract,
): boolean {
  if (
    contract.schemaVersion !==
    CONTEXT_SURFACE_CONTRACT_SCHEMA_VERSION
  ) {
    return false;
  }

  if (
    contract.id !==
    CONTEXT_SURFACE_CONTRACT_ID
  ) {
    return false;
  }

  if (
    contract.layer !==
    ContextSurfaceLayer.CONTEXT
  ) {
    return false;
  }

  if (
    contract.required !== true
  ) {
    return false;
  }

  if (
    !validateContextSurfaceCapabilities(
      contract.capability,
    )
  ) {
    return false;
  }

  if (
    !validateContextSurfaceState(
      contract.defaultState,
    )
  ) {
    return false;
  }

  return true;
}