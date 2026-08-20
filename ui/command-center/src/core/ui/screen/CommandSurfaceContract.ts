/**
 * MCK-UI-SCREEN-001.4
 *
 * Command Surface Contract
 *
 * Command Surface:
 * - represents user intent
 * - selects target
 * - requests execution
 *
 * It must NOT:
 * - execute domain logic
 * - own execution engine
 * - own Reality
 * - own Presence
 * - own Intelligence decision
 */


/* =========================================================
 * Contract Identity
 * ======================================================= */

export const COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;

export const COMMAND_SURFACE_CONTRACT_ID =
  "MCK-UI-SCREEN-001.4" as const;



/* =========================================================
 * Layer
 * ======================================================= */

export const CommandSurfaceLayer =
{
  COMMAND:
    "COMMAND",
} as const;


export type CommandSurfaceLayer =
  typeof CommandSurfaceLayer[keyof typeof CommandSurfaceLayer];



/* =========================================================
 * Intent
 * ======================================================= */

export const CommandIntentType =
{
  COMMAND:
    "COMMAND",

  QUERY:
    "QUERY",

  REQUEST:
    "REQUEST",

  ACTION:
    "ACTION",

  EXECUTE:
    "EXECUTE",

} as const;


export type CommandIntentType =
  typeof CommandIntentType[keyof typeof CommandIntentType];



export interface CommandIntentContract
{
  readonly type:
    CommandIntentType;

  readonly id:
    string;

  readonly label:
    string;

  readonly source:
    string;
}



/* =========================================================
 * Target
 * ======================================================= */

export const CommandTargetType =
{
  SYSTEM:
    "SYSTEM",

  DOMAIN:
    "DOMAIN",

  USER:
    "USER",

  RESOURCE:
    "RESOURCE",

  ROUTE:
    "ROUTE",

  NONE:
    "NONE",

} as const;


export type CommandTargetType =
  typeof CommandTargetType[keyof typeof CommandTargetType];



export interface CommandTargetContract
{
  readonly type:
    CommandTargetType;

  readonly id:
    string | null;

  readonly label:
    string | null;
}



/* =========================================================
 * Risk
 * ======================================================= */

export const CommandRiskLevel =
{
  NONE:
    "NONE",

  LOW:
    "LOW",

  MEDIUM:
    "MEDIUM",

  HIGH:
    "HIGH",

  CRITICAL:
    "CRITICAL",

} as const;


export type CommandRiskLevel =
  typeof CommandRiskLevel[keyof typeof CommandRiskLevel];



export const CommandConfirmationPolicy =
{
  NONE:
    "NONE",

  NEVER:
    "NEVER",

  OPTIONAL:
    "OPTIONAL",

  REQUIRED:
    "REQUIRED",

} as const;


export type CommandConfirmationPolicy =
  typeof CommandConfirmationPolicy[keyof typeof CommandConfirmationPolicy];



export interface CommandRiskContract
{
  readonly level:
    CommandRiskLevel;

  readonly confirmation:
    CommandConfirmationPolicy;
}



/* =========================================================
 * Execution
 * ======================================================= */

export const CommandExecutionState =
{
  IDLE:
    "IDLE",

  REQUESTED:
    "REQUESTED",

  QUEUED:
    "QUEUED",

  APPROVED:
    "APPROVED",

  RUNNING:
    "RUNNING",

  COMPLETED:
    "COMPLETED",

  FAILED:
    "FAILED",

  REJECTED:
    "REJECTED",

} as const;


export type CommandExecutionState =
  typeof CommandExecutionState[keyof typeof CommandExecutionState];



export interface CommandExecutionContract
{
  readonly state:
    CommandExecutionState;

  readonly executionRequested:
    boolean;

  readonly startedAt:
    string | null;

  readonly finishedAt:
    string | null;
}



/* =========================================================
 * Result
 * ======================================================= */

export const CommandResultType =
{
  NONE:
    "NONE",

  SUCCESS:
    "SUCCESS",

  FAILURE:
    "FAILURE",

  REJECTED:
    "REJECTED",

  PENDING:
    "PENDING",

} as const;


export type CommandResultType =
  typeof CommandResultType[keyof typeof CommandResultType];



export interface CommandResultContract
{
  readonly type:
    CommandResultType;

  readonly message:
    string | null;

  readonly data:
    unknown;
}



/* =========================================================
 * State
 * ======================================================= */

export interface CommandSurfaceStateContract
{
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



/* =========================================================
 * Capability
 * ======================================================= */

export interface CommandSurfaceCapabilityContract
{
  readonly canConsumeContext:
    boolean;

  readonly canRepresentIntent:
    boolean;

  readonly canRequestExecution:
    boolean;

  readonly canExecuteDomainLogic:
    boolean;

  readonly ownsExecutionEngine:
    boolean;

  readonly ownsRealityRenderer:
    boolean;

  readonly ownsPresenceRenderer:
    boolean;

  readonly ownsIntelligenceDecision:
    boolean;
}



/* =========================================================
 * Contract
 * ======================================================= */

export interface CommandSurfaceContract
{
  readonly schemaVersion:
    typeof COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION;

  readonly id:
    typeof COMMAND_SURFACE_CONTRACT_ID;

  readonly layer:
    typeof CommandSurfaceLayer.COMMAND;

  readonly required:
    true;

  readonly capability:
    CommandSurfaceCapabilityContract;

  readonly defaultState:
    CommandSurfaceStateContract;
}



/* =========================================================
 * Defaults
 * ======================================================= */

export const DEFAULT_COMMAND_TARGET:
CommandTargetContract =
{
  type:
    CommandTargetType.NONE,

  id:
    null,

  label:
    null,
};



export const DEFAULT_COMMAND_RISK:
CommandRiskContract =
{
  level:
    CommandRiskLevel.LOW,

  confirmation:
    CommandConfirmationPolicy.NONE,
};



export const DEFAULT_COMMAND_EXECUTION:
CommandExecutionContract =
{
  state:
    CommandExecutionState.IDLE,

  executionRequested:
    false,

  startedAt:
    null,

  finishedAt:
    null,
};



export const DEFAULT_COMMAND_RESULT:
CommandResultContract =
{
  type:
    CommandResultType.NONE,

  message:
    null,

  data:
    null,
};



export const DEFAULT_COMMAND_SURFACE_STATE:
CommandSurfaceStateContract =
{
  intent:
    null,

  target:
    DEFAULT_COMMAND_TARGET,

  risk:
    DEFAULT_COMMAND_RISK,

  execution:
    DEFAULT_COMMAND_EXECUTION,

  result:
    DEFAULT_COMMAND_RESULT,
};



export const COMMAND_SURFACE_CAPABILITIES:
CommandSurfaceCapabilityContract =
{
  canConsumeContext:
    true,

  canRepresentIntent:
    true,

  canRequestExecution:
    true,

  canExecuteDomainLogic:
    false,

  ownsExecutionEngine:
    false,

  ownsRealityRenderer:
    false,

  ownsPresenceRenderer:
    false,

  ownsIntelligenceDecision:
    false,
};



export const COMMAND_SURFACE_CONTRACT:
CommandSurfaceContract =
{
  schemaVersion:
    COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION,

  id:
    COMMAND_SURFACE_CONTRACT_ID,

  layer:
    CommandSurfaceLayer.COMMAND,

  required:
    true,

  capability:
    COMMAND_SURFACE_CAPABILITIES,

  defaultState:
    DEFAULT_COMMAND_SURFACE_STATE,
};



/* =========================================================
 * Factory
 * ======================================================= */

export function createCommandIntent(
  type:
    CommandIntentType,

  id:
    string,

  label:
    string,

  source:
    string,
):
CommandIntentContract
{
  return {

    type,

    id,

    label,

    source,

  };
}



export function createCommandTarget(
  type:
    CommandTargetType = CommandTargetType.NONE,

  id:
    string | null = null,

  label:
    string | null = null,
):
CommandTargetContract
{
  return {

    type,

    id,

    label,

  };
}



export function createEmptyCommandTarget():
CommandTargetContract
{
  return {
    ...DEFAULT_COMMAND_TARGET,
  };
}



/* =========================================================
 * Capability Checks
 * ======================================================= */

export function canCommandRequestExecution(
  capability:
    CommandSurfaceCapabilityContract,
):
boolean
{
  return (
    capability.canRequestExecution === true
  );
}



export function canCommandExecuteDomainLogic(
  capability:
    CommandSurfaceCapabilityContract,
):
boolean
{
  return (
    capability.canExecuteDomainLogic === true
  );
}



export function commandSurfaceOwnsExecutionEngine(
  capability:
    CommandSurfaceCapabilityContract,
):
boolean
{
  return (
    capability.ownsExecutionEngine === true
  );
}



/* =========================================================
 * Validation
 * ======================================================= */

export function validateCommandTarget(
  target:
    CommandTargetContract,
):
boolean
{
  if(
    target.type === CommandTargetType.NONE
  )
  {
    return (
      target.id === null &&
      target.label === null
    );
  }


  return Boolean(
    target.id,
  );
}



export function validateCommandExecution(
  execution:
    CommandExecutionContract,
):
boolean
{
  if(
    execution.state === CommandExecutionState.IDLE
  )
  {
    return (
      execution.executionRequested === false
    );
  }

  return true;
}



export function validateCommandSurfaceState(
  state:
    CommandSurfaceStateContract,
):
boolean
{
  if(
    !validateCommandTarget(
      state.target,
    )
  )
  {
    return false;
  }


  if(
    !validateCommandExecution(
      state.execution,
    )
  )
  {
    return false;
  }


  if(
    state.execution.executionRequested === true &&
    state.intent === null
  )
  {
    return false;
  }


  return true;
}



export function validateCommandSurfaceCapabilities(
  capability:
    CommandSurfaceCapabilityContract,
):
boolean
{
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



export function validateCommandSurfaceContract(
  contract:
    CommandSurfaceContract,
):
boolean
{
  return (

    contract.schemaVersion ===
      COMMAND_SURFACE_CONTRACT_SCHEMA_VERSION &&

    contract.id ===
      COMMAND_SURFACE_CONTRACT_ID &&

    contract.layer ===
      CommandSurfaceLayer.COMMAND &&

    contract.required === true &&

    validateCommandSurfaceCapabilities(
      contract.capability,
    ) &&

    validateCommandSurfaceState(
      contract.defaultState,
    )

  );
}