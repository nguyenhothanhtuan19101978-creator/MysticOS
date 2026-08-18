/**
 * MCK-UI-SCREEN-001.6
 *
 * System Overlay Contract
 *
 * The System Overlay is the highest UI presentation boundary.
 *
 * It may represent:
 * - system status
 * - connection state
 * - runtime state
 * - governance state
 * - notifications
 * - warnings
 * - critical alerts
 * - transient system messages
 *
 * It must NOT:
 * - own Reality
 * - own Presence
 * - own Context
 * - own Command execution
 * - own Intelligence reasoning
 * - mutate domain state directly
 */

export const SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;

export const SYSTEM_OVERLAY_CONTRACT_ID =
  "MCK-UI-SCREEN-001.6" as const;

export enum SystemOverlayLayer {
  SYSTEM_OVERLAY = "SYSTEM_OVERLAY",
}

export enum SystemOverlayState {
  IDLE = "IDLE",
  ACTIVE = "ACTIVE",
  WARNING = "WARNING",
  CRITICAL = "CRITICAL",
}

export enum SystemOverlayMessageType {
  INFO = "INFO",
  SUCCESS = "SUCCESS",
  WARNING = "WARNING",
  ERROR = "ERROR",
  CRITICAL = "CRITICAL",
}

export enum SystemOverlayRuntimeState {
  UNKNOWN = "UNKNOWN",
  STARTING = "STARTING",
  READY = "READY",
  DEGRADED = "DEGRADED",
  FAILED = "FAILED",
}

export enum SystemOverlayConnectionState {
  UNKNOWN = "UNKNOWN",
  CONNECTING = "CONNECTING",
  CONNECTED = "CONNECTED",
  DEGRADED = "DEGRADED",
  DISCONNECTED = "DISCONNECTED",
}

export enum SystemOverlayGovernanceState {
  UNKNOWN = "UNKNOWN",
  COMPLIANT = "COMPLIANT",
  RESTRICTED = "RESTRICTED",
  BLOCKED = "BLOCKED",
}

export enum SystemOverlayAttentionLevel {
  NONE = "NONE",
  NOTICE = "NOTICE",
  IMPORTANT = "IMPORTANT",
  CRITICAL = "CRITICAL",
}

export interface SystemOverlayMessageContract {
  readonly id: string;
  readonly type: SystemOverlayMessageType;
  readonly title: string;
  readonly message: string;
  readonly timestamp: number;
}

export interface SystemOverlayRuntimeContract {
  readonly state: SystemOverlayRuntimeState;
}

export interface SystemOverlayConnectionContract {
  readonly state: SystemOverlayConnectionState;
}

export interface SystemOverlayGovernanceContract {
  readonly state: SystemOverlayGovernanceState;
}

export interface SystemOverlayAttentionContract {
  readonly level: SystemOverlayAttentionLevel;
}

export interface SystemOverlayStateContract {
  readonly state: SystemOverlayState;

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

export interface SystemOverlayCapabilityContract {
  /**
   * Overlay may represent system state.
   */
  readonly canRepresentSystemState: true;

  /**
   * Overlay may represent runtime state.
   */
  readonly canRepresentRuntimeState: true;

  /**
   * Overlay may represent connection state.
   */
  readonly canRepresentConnectionState: true;

  /**
   * Overlay may represent governance state.
   */
  readonly canRepresentGovernanceState: true;

  /**
   * Overlay may represent notifications.
   */
  readonly canRepresentNotifications: true;

  /**
   * Overlay may request attention.
   */
  readonly canRequestAttention: true;

  /**
   * Overlay cannot execute commands.
   */
  readonly canExecuteCommand: false;

  /**
   * Overlay cannot execute intelligence.
   */
  readonly canExecuteIntelligence: false;

  /**
   * Overlay does not own intelligence.
   */
  readonly ownsIntelligenceEngine: false;

  /**
   * Overlay does not own domain state.
   */
  readonly ownsDomainState: false;

  /**
   * Overlay does not own Reality.
   */
  readonly ownsRealityRenderer: false;

  /**
   * Overlay does not own Presence.
   */
  readonly ownsPresenceRenderer: false;
}

export interface SystemOverlayContract {
  readonly schemaVersion:
    typeof SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION;

  readonly id:
    typeof SYSTEM_OVERLAY_CONTRACT_ID;

  readonly layer:
    SystemOverlayLayer.SYSTEM_OVERLAY;

  readonly required: true;

  readonly capability:
    SystemOverlayCapabilityContract;

  readonly defaultState:
    SystemOverlayStateContract;
}

export const SYSTEM_OVERLAY_CAPABILITIES:
  SystemOverlayCapabilityContract = {
    canRepresentSystemState: true,
    canRepresentRuntimeState: true,
    canRepresentConnectionState: true,
    canRepresentGovernanceState: true,
    canRepresentNotifications: true,
    canRequestAttention: true,

    canExecuteCommand: false,
    canExecuteIntelligence: false,

    ownsIntelligenceEngine: false,
    ownsDomainState: false,

    ownsRealityRenderer: false,
    ownsPresenceRenderer: false,
  };

export const DEFAULT_SYSTEM_OVERLAY_RUNTIME:
  SystemOverlayRuntimeContract = {
    state:
      SystemOverlayRuntimeState.UNKNOWN,
  };

export const DEFAULT_SYSTEM_OVERLAY_CONNECTION:
  SystemOverlayConnectionContract = {
    state:
      SystemOverlayConnectionState.UNKNOWN,
  };

export const DEFAULT_SYSTEM_OVERLAY_GOVERNANCE:
  SystemOverlayGovernanceContract = {
    state:
      SystemOverlayGovernanceState.UNKNOWN,
  };

export const DEFAULT_SYSTEM_OVERLAY_ATTENTION:
  SystemOverlayAttentionContract = {
    level:
      SystemOverlayAttentionLevel.NONE,
  };

export const DEFAULT_SYSTEM_OVERLAY_STATE:
  SystemOverlayStateContract = {
    state:
      SystemOverlayState.IDLE,

    runtime:
      DEFAULT_SYSTEM_OVERLAY_RUNTIME,

    connection:
      DEFAULT_SYSTEM_OVERLAY_CONNECTION,

    governance:
      DEFAULT_SYSTEM_OVERLAY_GOVERNANCE,

    messages: [],

    attention:
      DEFAULT_SYSTEM_OVERLAY_ATTENTION,
  };

export const SYSTEM_OVERLAY_CONTRACT:
  SystemOverlayContract = {
    schemaVersion:
      SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION,

    id:
      SYSTEM_OVERLAY_CONTRACT_ID,

    layer:
      SystemOverlayLayer.SYSTEM_OVERLAY,

    required: true,

    capability:
      SYSTEM_OVERLAY_CAPABILITIES,

    defaultState:
      DEFAULT_SYSTEM_OVERLAY_STATE,
  };

export function createSystemOverlayMessage(
  id: string,
  type: SystemOverlayMessageType,
  title: string,
  message: string,
  timestamp: number = Date.now(),
): SystemOverlayMessageContract {
  return {
    id,
    type,
    title,
    message,
    timestamp,
  };
}

export function validateSystemOverlayMessage(
  message:
    SystemOverlayMessageContract,
): boolean {
  return (
    Boolean(message.id) &&
    Boolean(message.title) &&
    Boolean(message.message) &&
    Number.isFinite(message.timestamp)
  );
}

export function validateSystemOverlayMessages(
  messages:
    SystemOverlayMessageContract[],
): boolean {
  return messages.every(
    validateSystemOverlayMessage,
  );
}

export function validateSystemOverlayCapabilities(
  capability:
    SystemOverlayCapabilityContract,
): boolean {
  return (
    capability.canRepresentSystemState === true &&
    capability.canRepresentRuntimeState === true &&
    capability.canRepresentConnectionState === true &&
    capability.canRepresentGovernanceState === true &&
    capability.canRepresentNotifications === true &&
    capability.canRequestAttention === true &&

    capability.canExecuteCommand === false &&
    capability.canExecuteIntelligence === false &&

    capability.ownsIntelligenceEngine === false &&
    capability.ownsDomainState === false &&

    capability.ownsRealityRenderer === false &&
    capability.ownsPresenceRenderer === false
  );
}

export function validateSystemOverlayState(
  state:
    SystemOverlayStateContract,
): boolean {
  return validateSystemOverlayMessages(
    [...state.messages],
  );
}

export function validateSystemOverlayContract(
  contract:
    SystemOverlayContract,
): boolean {
  return (
    contract.schemaVersion ===
      SYSTEM_OVERLAY_CONTRACT_SCHEMA_VERSION &&

    contract.id ===
      SYSTEM_OVERLAY_CONTRACT_ID &&

    contract.layer ===
      SystemOverlayLayer.SYSTEM_OVERLAY &&

    contract.required === true &&

    validateSystemOverlayCapabilities(
      contract.capability,
    ) &&

    validateSystemOverlayState(
      contract.defaultState,
    )
  );
}