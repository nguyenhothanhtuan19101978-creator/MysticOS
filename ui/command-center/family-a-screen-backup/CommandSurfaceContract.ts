/**
 * MCK-UI-SCREEN-001.4
 *
 * Command Surface Contract
 *
 * Establishes the command interaction boundary of the
 * MysticOS Main Screen.
 *
 * COMMAND SURFACE answers:
 *
 *   - What intent is being expressed?
 *   - What command is selected?
 *   - What is the command target?
 *   - Does the command require confirmation?
 *   - What is the current execution state?
 *   - What result should be represented?
 *
 * COMMAND SURFACE DOES NOT:
 *
 *   - execute domain commands directly
 *   - own the execution engine
 *   - mutate domain state directly
 *   - render Reality
 *   - own Presence
 *   - make Intelligence decisions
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

export const COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;

export const COMMAND_SURFACE_CONTRACT_ID =
  "MCK-UI-SCREEN-001.4" as const;

/**
 * Command surface identity.
 */
export enum CommandSurfaceLayer {
  COMMAND = "COMMAND",
}

/**
 * User intent categories.
 */
export enum CommandIntentType {
  NAVIGATE = "NAVIGATE",
  SELECT = "SELECT",
  CREATE = "CREATE",
  UPDATE = "UPDATE",
  DELETE = "DELETE",
  EXECUTE = "EXECUTE",
  QUERY = "QUERY",
  APPROVE = "APPROVE",
  CANCEL = "CANCEL",
}

/**
 * Command lifecycle.
 */
export enum CommandExecutionState {
  IDLE = "IDLE",
  READY = "READY",
  CONFIRMATION_REQUIRED = "CONFIRMATION_REQUIRED",
  QUEUED = "QUEUED",
  EXECUTING = "EXECUTING",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
  CANCELLED = "CANCELLED",
}

/**
 * Command target types.
 */
export enum CommandTargetType {
  NONE = "NONE",
  SURFACE = "SURFACE",
  OBJECT = "OBJECT",
  ENTITY = "ENTITY",
  ROUTE = "ROUTE",
  SYSTEM = "SYSTEM",
}

/**
 * Command risk level.
 */
export enum CommandRiskLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

/**
 * Command confirmation policy.
 */
export enum CommandConfirmationPolicy {
  NONE = "NONE",
  OPTIONAL = "OPTIONAL",
  REQUIRED = "REQUIRED",
}

/**
 * Command result type.
 */
export enum CommandResultType {
  NONE = "NONE",
  SUCCESS = "SUCCESS",
  FAILURE = "FAILURE",
  INFORMATION = "INFORMATION",
}

/**
 * Command intent contract.
 */
export interface CommandIntentContract {
  readonly type: CommandIntentType;

  readonly id: string;

  readonly label: string;

  readonly source:
    | "USER"
    | "CONTEXT"
    | "INTELLIGENCE";
}

/**
 * Command target contract.
 */
export interface CommandTargetContract {
  readonly type: CommandTargetType;

  readonly id: string | null;

  readonly label: string | null;
}

/**
 * Command risk contract.
 */
export interface CommandRiskContract {
  readonly level: CommandRiskLevel;

  readonly confirmation:
    CommandConfirmationPolicy;
}

/**
 * Command result contract.
 */
export interface CommandResultContract {
  readonly type: CommandResultType;

  readonly message: string | null;

  readonly timestamp: number | null;
}

/**
 * Command execution contract.
 */
export interface CommandExecutionContract {
  readonly state:
    CommandExecutionState;

  /**
   * UI represents execution state.
   * It does not own execution.
   */
  readonly executionEngineOwned: false;

  /**
   * Command surface may request execution.
   */
  readonly executionRequested: boolean;
}

/**
 * Command surface state.
 */
export interface CommandSurfaceStateContract {
  readonly intent:
    CommandIntentContract | null;

  readonly target:
    CommandTargetContract;

  readonly risk:
    CommandRiskContract;

  readonly execution:
    CommandExecutionContract;

  readonly result:
    CommandResultContract;
}

/**
 * Command surface capability boundary.
 */
export interface CommandSurfaceCapabilityContract {
  /**
   * Command Surface may consume Context.
   */
  readonly canConsumeContext: true;

  /**
   * Command Surface may represent intent.
   */
  readonly canRepresentIntent: true;

  /**
   * Command Surface may request execution.
   */
  readonly canRequestExecution: true;

  /**
   * Command Surface does not execute domain logic.
   */
  readonly canExecuteDomainLogic: false;

  /**
   * Command Surface does not own execution engine.
   */
  readonly ownsExecutionEngine: false;

  /**
   * Command Surface does not own Reality.
   */
  readonly ownsRealityRenderer: false;

  /**
   * Command Surface does not own Presence.
   */
  readonly ownsPresenceRenderer: false;

  /**
   * Command Surface does not make Intelligence decisions.
   */
  readonly ownsIntelligenceDecision: false;
}

/**
 * Complete Command Surface Contract.
 */
export interface CommandSurfaceContract {
  readonly schemaVersion:
    typeof COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION;

  readonly id:
    typeof COMMAND_SURFACE_CONTRACT_ID;

  readonly layer:
    CommandSurfaceLayer.COMMAND;

  readonly required: true;

  readonly capability:
    CommandSurfaceCapabilityContract;

  readonly defaultState:
    CommandSurfaceStateContract;
}

/**
 * Canonical capabilities.
 */
export const COMMAND_SURFACE_CAPABILITIES:
  CommandSurfaceCapabilityContract =
  {
    canConsumeContext: true,

    canRepresentIntent: true,

    canRequestExecution: true,

    canExecuteDomainLogic: false,

    ownsExecutionEngine: false,

    ownsRealityRenderer: false,

    ownsPresenceRenderer: false,

    ownsIntelligenceDecision: false,
  };

/**
 * Default target.
 */
export const DEFAULT_COMMAND_TARGET:
  CommandTargetContract =
  {
    type:
      CommandTargetType.NONE,

    id: null,

    label: null,
  };

/**
 * Default risk.
 */
export const DEFAULT_COMMAND_RISK:
  CommandRiskContract =
  {
    level:
      CommandRiskLevel.LOW,

    confirmation:
      CommandConfirmationPolicy.NONE,
  };

/**
 * Default execution state.
 */
export const DEFAULT_COMMAND_EXECUTION:
  CommandExecutionContract =
  {
    state:
      CommandExecutionState.IDLE,

    executionEngineOwned: false,

    executionRequested: false,
  };

/**
 * Default result.
 */
export const DEFAULT_COMMAND_RESULT:
  CommandResultContract =
  {
    type:
      CommandResultType.NONE,

    message: null,

    timestamp: null,
  };

/**
 * Default command surface state.
 */
export const DEFAULT_COMMAND_SURFACE_STATE:
  CommandSurfaceStateContract =
  {
    intent: null,

    target:
      DEFAULT_COMMAND_TARGET,

    risk:
      DEFAULT_COMMAND_RISK,

    execution:
      DEFAULT_COMMAND_EXECUTION,

    result:
      DEFAULT_COMMAND_RESULT,
  };

/**
 * Canonical Command Surface contract.
 */
export const COMMAND_SURFACE_CONTRACT:
  CommandSurfaceContract =
  {
    schemaVersion:
      COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION,

    id:
      COMMAND_SURFACE_CONTRACT_ID,

    layer:
      CommandSurfaceLayer.COMMAND,

    required: true,

    capability:
      COMMAND_SURFACE_CAPABILITIES,

    defaultState:
      DEFAULT_COMMAND_SURFACE_STATE,
  };

/**
 * Create a command intent.
 */
export function createCommandIntent(
  type: CommandIntentType,
  id: string,
  label: string,
  source:
    | "USER"
    | "CONTEXT"
    | "INTELLIGENCE",
): CommandIntentContract {
  return {
    type,
    id,
    label,
    source,
  };
}

/**
 * Create a command target.
 */
export function createCommandTarget(
  type: CommandTargetType,
  id: string,
  label: string,
): CommandTargetContract {
  return {
    type,
    id,
    label,
  };
}

/**
 * Create an empty command target.
 */
export function createEmptyCommandTarget():
  CommandTargetContract {
  return {
    type:
      CommandTargetType.NONE,

    id: null,

    label: null,
  };
}

/**
 * Determine whether execution may be requested.
 *
 * This represents a UI capability, not execution itself.
 */
export function canCommandRequestExecution():
  true {
  return true;
}

/**
 * Determine whether the surface executes domain logic.
 */
export function canCommandExecuteDomainLogic():
  false {
  return false;
}

/**
 * Determine whether the surface owns execution.
 */
export function commandSurfaceOwnsExecutionEngine():
  false {
  return false;
}

/**
 * Validate command capabilities.
 */
export function validateCommandSurfaceCapabilities(
  capability:
    CommandSurfaceCapabilityContract,
): boolean {
  return (
    capability.canConsumeContext === true &&
    capability.canRepresentIntent === true &&
    capability.canRequestExecution === true &&
    capability.canExecuteDomainLogic === false &&
    capability.ownsExecutionEngine === false &&
    capability.ownsRealityRenderer === false &&
    capability.ownsPresenceRenderer === false &&
    capability.ownsIntelligenceDecision === false
  );
}

/**
 * Validate command target.
 */
export function validateCommandTarget(
  target:
    CommandTargetContract,
): boolean {
  if (
    target.type ===
    CommandTargetType.NONE
  ) {
    return (
      target.id === null &&
      target.label === null
    );
  }

  return Boolean(
    target.id &&
    target.label,
  );
}

/**
 * Validate command execution state.
 */
export function validateCommandExecution(
  execution:
    CommandExecutionContract,
): boolean {
  if (
    execution.executionEngineOwned !==
    false
  ) {
    return false;
  }

  if (
    execution.state ===
      CommandExecutionState.IDLE &&
    execution.executionRequested
  ) {
    return false;
  }

  return true;
}

/**
 * Validate command state.
 */
export function validateCommandSurfaceState(
  state:
    CommandSurfaceStateContract,
): boolean {
  if (
    !validateCommandTarget(
      state.target,
    )
  ) {
    return false;
  }

  if (
    !validateCommandExecution(
      state.execution,
    )
  ) {
    return false;
  }

  if (
    state.intent === null &&
    state.execution.executionRequested
  ) {
    return false;
  }

  return true;
}

/**
 * Validate complete Command Surface contract.
 */
export function validateCommandSurfaceContract(
  contract:
    CommandSurfaceContract,
): boolean {
  if (
    contract.schemaVersion !==
    COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION
  ) {
    return false;
  }

  if (
    contract.id !==
    COMMAND_SURFACE_CONTRACT_ID
  ) {
    return false;
  }

  if (
    contract.layer !==
    CommandSurfaceLayer.COMMAND
  ) {
    return false;
  }

  if (
    contract.required !== true
  ) {
    return false;
  }

  if (
    !validateCommandSurfaceCapabilities(
      contract.capability,
    )
  ) {
    return false;
  }

  if (
    !validateCommandSurfaceState(
      contract.defaultState,
    )
  ) {
    return false;
  }

  return true;
}