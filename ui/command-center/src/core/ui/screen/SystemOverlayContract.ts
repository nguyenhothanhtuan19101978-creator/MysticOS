/**
 * MCK-UI-SCREEN-001.6
 *
 * System Overlay Contract
 *
 * Highest UI presentation boundary.
 *
 * System Overlay may represent:
 * - system status
 * - runtime state
 * - connection state
 * - governance state
 * - notifications
 *
 * System Overlay MUST NOT:
 * - own Reality
 * - own Presence
 * - execute commands
 * - own intelligence reasoning
 * - mutate domain state
 */


export const SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;


export const SYSTEM_OVERLAY_CONTRACT_ID =
  "MCK-UI-SCREEN-001.6" as const;



// ============================================================
// ENUMS
// ============================================================


export const SystemOverlayLayer =
{
  SYSTEM_OVERLAY:
    "SYSTEM_OVERLAY",

} as const;


export type SystemOverlayLayer =
  typeof SystemOverlayLayer[keyof typeof SystemOverlayLayer];




export const SystemOverlayState =
{
  IDLE:
    "IDLE",

  ACTIVE:
    "ACTIVE",

  WARNING:
    "WARNING",

  CRITICAL:
    "CRITICAL",

} as const;


export type SystemOverlayState =
  typeof SystemOverlayState[keyof typeof SystemOverlayState];




export const SystemOverlayMessageType =
{
  INFO:
    "INFO",

  SUCCESS:
    "SUCCESS",

  WARNING:
    "WARNING",

  ERROR:
    "ERROR",

  CRITICAL:
    "CRITICAL",

} as const;


export type SystemOverlayMessageType =
  typeof SystemOverlayMessageType[keyof typeof SystemOverlayMessageType];




export const SystemOverlayRuntimeState =
{
  UNKNOWN:
    "UNKNOWN",

  STARTING:
    "STARTING",

  READY:
    "READY",

  DEGRADED:
    "DEGRADED",

  FAILED:
    "FAILED",

} as const;


export type SystemOverlayRuntimeState =
  typeof SystemOverlayRuntimeState[keyof typeof SystemOverlayRuntimeState];




export const SystemOverlayConnectionState =
{
  UNKNOWN:
    "UNKNOWN",

  CONNECTING:
    "CONNECTING",

  CONNECTED:
    "CONNECTED",

  DEGRADED:
    "DEGRADED",

  DISCONNECTED:
    "DISCONNECTED",

} as const;


export type SystemOverlayConnectionState =
  typeof SystemOverlayConnectionState[keyof typeof SystemOverlayConnectionState];




export const SystemOverlayGovernanceState =
{
  UNKNOWN:
    "UNKNOWN",

  COMPLIANT:
    "COMPLIANT",

  RESTRICTED:
    "RESTRICTED",

  BLOCKED:
    "BLOCKED",

} as const;


export type SystemOverlayGovernanceState =
  typeof SystemOverlayGovernanceState[keyof typeof SystemOverlayGovernanceState];




export const SystemOverlayAttentionLevel =
{
  NONE:
    "NONE",

  NOTICE:
    "NOTICE",

  IMPORTANT:
    "IMPORTANT",

  CRITICAL:
    "CRITICAL",

} as const;


export type SystemOverlayAttentionLevel =
  typeof SystemOverlayAttentionLevel[keyof typeof SystemOverlayAttentionLevel];




// ============================================================
// MESSAGE CONTRACT
// ============================================================


export interface SystemOverlayMessageContract {

  readonly id:
    string;


  readonly type:
    SystemOverlayMessageType;


  readonly title:
    string;


  readonly message:
    string;


  readonly timestamp:
    number;

}




// ============================================================
// STATE CONTRACTS
// ============================================================


export interface SystemOverlayRuntimeContract {

  readonly state:
    SystemOverlayRuntimeState;

}




export interface SystemOverlayConnectionContract {

  readonly state:
    SystemOverlayConnectionState;

}




export interface SystemOverlayGovernanceContract {

  readonly state:
    SystemOverlayGovernanceState;

}




export interface SystemOverlayAttentionContract {

  readonly level:
    SystemOverlayAttentionLevel;

}




export interface SystemOverlayStateContract {

  readonly state:
    SystemOverlayState;


  readonly runtime:
    SystemOverlayRuntimeContract;


  readonly connection:
    SystemOverlayConnectionContract;


  readonly governance:
    SystemOverlayGovernanceContract;


  readonly messages:
    readonly SystemOverlayMessageContract[];


  readonly attention:
    SystemOverlayAttentionContract;

}




// ============================================================
// CAPABILITY CONTRACT
// ============================================================
// IMPORTANT:
// Boolean widening.
// Validator owns architectural truth.
// ============================================================


export interface SystemOverlayCapabilityContract {


  readonly canRepresentSystemState:
    boolean;


  readonly canRepresentRuntimeState:
    boolean;


  readonly canRepresentConnectionState:
    boolean;


  readonly canRepresentGovernanceState:
    boolean;


  readonly canRepresentNotifications:
    boolean;


  readonly canRequestAttention:
    boolean;



  /**
   * MUST remain false in validator.
   */
  readonly canExecuteCommand:
    boolean;



  /**
   * MUST remain false in validator.
   */
  readonly canExecuteIntelligence:
    boolean;



  readonly ownsIntelligenceEngine:
    boolean;



  readonly ownsDomainState:
    boolean;



  readonly ownsRealityRenderer:
    boolean;



  readonly ownsPresenceRenderer:
    boolean;

}
// ============================================================
// CANONICAL CAPABILITY
// ============================================================
/**
 * Complete System Overlay Contract.
 *
 * MCK-UI-SCREEN-001.6
 *
 * Defines the immutable boundary
 * of the system presentation layer.
 */
export interface SystemOverlayContract {

  readonly schemaVersion:
    typeof SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION;


  readonly id:
    typeof SYSTEM_OVERLAY_CONTRACT_ID;


  readonly layer:
    typeof SystemOverlayLayer.SYSTEM_OVERLAY;


  readonly required:
    true;


  readonly capability:
    SystemOverlayCapabilityContract;


  readonly defaultState:
    SystemOverlayStateContract;

}

export const SYSTEM_OVERLAY_CAPABILITIES:
  SystemOverlayCapabilityContract =
{

  canRepresentSystemState:
    true,


  canRepresentRuntimeState:
    true,


  canRepresentConnectionState:
    true,


  canRepresentGovernanceState:
    true,


  canRepresentNotifications:
    true,


  canRequestAttention:
    true,


  /**
   * Architectural boundaries:
   *
   * System Overlay is presentation only.
   */
  canExecuteCommand:
    false,


  canExecuteIntelligence:
    false,


  ownsIntelligenceEngine:
    false,


  ownsDomainState:
    false,


  ownsRealityRenderer:
    false,


  ownsPresenceRenderer:
    false,

};




// ============================================================
// DEFAULT RUNTIME
// ============================================================


export const DEFAULT_SYSTEM_OVERLAY_RUNTIME:
  SystemOverlayRuntimeContract =
{

  state:
    SystemOverlayRuntimeState.UNKNOWN,

};




export const DEFAULT_SYSTEM_OVERLAY_CONNECTION:
  SystemOverlayConnectionContract =
{

  state:
    SystemOverlayConnectionState.UNKNOWN,

};




export const DEFAULT_SYSTEM_OVERLAY_GOVERNANCE:
  SystemOverlayGovernanceContract =
{

  state:
    SystemOverlayGovernanceState.UNKNOWN,

};




export const DEFAULT_SYSTEM_OVERLAY_ATTENTION:
  SystemOverlayAttentionContract =
{

  level:
    SystemOverlayAttentionLevel.NONE,

};




// ============================================================
// DEFAULT STATE
// ============================================================


export const DEFAULT_SYSTEM_OVERLAY_STATE:
  SystemOverlayStateContract =
{

  state:
    SystemOverlayState.IDLE,


  runtime:
    DEFAULT_SYSTEM_OVERLAY_RUNTIME,


  connection:
    DEFAULT_SYSTEM_OVERLAY_CONNECTION,


  governance:
    DEFAULT_SYSTEM_OVERLAY_GOVERNANCE,


  messages:
    [],


  attention:
    DEFAULT_SYSTEM_OVERLAY_ATTENTION,

};




// ============================================================
// CANONICAL CONTRACT
// ============================================================


export const SYSTEM_OVERLAY_CONTRACT:
  SystemOverlayContract =
{

  schemaVersion:
    SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION,


  id:
    SYSTEM_OVERLAY_CONTRACT_ID,


  layer:
    SystemOverlayLayer.SYSTEM_OVERLAY,


  required:
    true,


  capability:
    SYSTEM_OVERLAY_CAPABILITIES,


  defaultState:
    DEFAULT_SYSTEM_OVERLAY_STATE,

};




// ============================================================
// MESSAGE FACTORY
// ============================================================


export function createSystemOverlayMessage(

  id:
    string,

  type:
    SystemOverlayMessageType,

  title:
    string,

  message:
    string,

  timestamp:
    number = Date.now(),

):
  SystemOverlayMessageContract {

  return {

    id,

    type,

    title,

    message,

    timestamp,

  };

}




// ============================================================
// MESSAGE VALIDATION
// ============================================================


export function validateSystemOverlayMessage(
  message:
    SystemOverlayMessageContract,
):
  boolean {

  return (

    Boolean(message.id)

    &&

    Boolean(message.title)

    &&

    Boolean(message.message)

    &&

    Number.isFinite(
      message.timestamp,
    )

  );

}




export function validateSystemOverlayMessages(
  messages:
    SystemOverlayMessageContract[],
):
  boolean {

  return messages.every(
    validateSystemOverlayMessage,
  );

}




// ============================================================
// CAPABILITY VALIDATION
// ============================================================


export function validateSystemOverlayCapabilities(

  capability:
    SystemOverlayCapabilityContract,

):
  boolean {

  return (

    capability.canRepresentSystemState === true

    &&

    capability.canRepresentRuntimeState === true

    &&

    capability.canRepresentConnectionState === true

    &&

    capability.canRepresentGovernanceState === true

    &&

    capability.canRepresentNotifications === true

    &&

    capability.canRequestAttention === true



    &&



    /**
     * Forbidden ownership/execution.
     */
    capability.canExecuteCommand === false

    &&

    capability.canExecuteIntelligence === false


    &&


    capability.ownsIntelligenceEngine === false

    &&

    capability.ownsDomainState === false


    &&


    capability.ownsRealityRenderer === false

    &&

    capability.ownsPresenceRenderer === false

  );

}




// ============================================================
// STATE VALIDATION
// ============================================================


export function validateSystemOverlayState(

  state:
    SystemOverlayStateContract,

):
  boolean {


  return (

    Object.values(
      SystemOverlayState,
    ).includes(
      state.state,
    )

    &&

    validateSystemOverlayMessages(
      [...state.messages],
    )

  );

}




// ============================================================
// FULL CONTRACT VALIDATION
// ============================================================


export function validateSystemOverlayContract(

  contract:
    SystemOverlayContract,

):
  boolean {


  return (

    contract.schemaVersion ===
      SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION



    &&



    contract.id ===
      SYSTEM_OVERLAY_CONTRACT_ID



    &&



    contract.layer ===
      SystemOverlayLayer.SYSTEM_OVERLAY



    &&



    contract.required === true



    &&



    validateSystemOverlayCapabilities(
      contract.capability,
    )



    &&



    validateSystemOverlayState(
      contract.defaultState,
    )

  );

}




// ============================================================
// LEGACY COMPATIBILITY
// ============================================================


export function isSystemOverlayContract(

  value:
    unknown,

):
  value is SystemOverlayContract {


  if (

    value === null

    ||

    typeof value !== "object"

  ) {

    return false;

  }


  return validateSystemOverlayContract(
    value as SystemOverlayContract,
  );

}




export const SYSTEM_OVERLAY_CONTRACT_IDENTITY =
{

  schemaVersion:
    SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION,


  id:
    SYSTEM_OVERLAY_CONTRACT_ID,


  layer:
    SystemOverlayLayer.SYSTEM_OVERLAY,

} as const;