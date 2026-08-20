import {
  describe,
  expect,
  it,
} from "vitest";
import type {
  SystemOverlayContract,
} from "../SystemOverlayContract";
import {
  SYSTEM_OVERLAY_CONTRACT,
  SYSTEM_OVERLAY_CONTRACT_ID,
  SYSTEM_OVERLAY_CAPABILITIES,
  DEFAULT_SYSTEM_OVERLAY_STATE,

  SystemOverlayLayer,
  SystemOverlayState,
  SystemOverlayMessageType,
  SystemOverlayRuntimeState,
  SystemOverlayConnectionState,
  SystemOverlayGovernanceState,
  SystemOverlayAttentionLevel,

  createSystemOverlayMessage,

  validateSystemOverlayMessage,
  validateSystemOverlayMessages,
  validateSystemOverlayCapabilities,
  validateSystemOverlayState,
  validateSystemOverlayContract,
} from "../SystemOverlayContract";

describe(
  "MCK-UI-SCREEN-001.6 â€” System Overlay Contract",
  () => {
    it("defines the canonical contract identity", () => {
      expect(
        SYSTEM_OVERLAY_CONTRACT_ID,
      ).toBe(
        "MCK-UI-SCREEN-001.6",
      );

      expect(
        SYSTEM_OVERLAY_CONTRACT.schemaVersion,
      ).toBe("1.0");
    });

    it("defines System Overlay as the canonical layer", () => {
      expect(
        SYSTEM_OVERLAY_CONTRACT.layer,
      ).toBe(
        SystemOverlayLayer.SYSTEM_OVERLAY,
      );

      expect(
        SYSTEM_OVERLAY_CONTRACT.required,
      ).toBe(true);
    });

    it("can represent system state", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canRepresentSystemState,
      ).toBe(true);
    });

    it("can represent runtime state", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canRepresentRuntimeState,
      ).toBe(true);
    });

    it("can represent connection state", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canRepresentConnectionState,
      ).toBe(true);
    });

    it("can represent governance state", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canRepresentGovernanceState,
      ).toBe(true);
    });

    it("can represent notifications", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canRepresentNotifications,
      ).toBe(true);
    });

    it("can request attention", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canRequestAttention,
      ).toBe(true);
    });

    it("cannot execute commands", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canExecuteCommand,
      ).toBe(false);
    });

    it("cannot execute intelligence", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .canExecuteIntelligence,
      ).toBe(false);
    });

    it("does not own intelligence engine", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .ownsIntelligenceEngine,
      ).toBe(false);
    });

    it("does not own domain state", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .ownsDomainState,
      ).toBe(false);
    });

    it("does not own Reality renderer", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .ownsRealityRenderer,
      ).toBe(false);
    });

    it("does not own Presence renderer", () => {
      expect(
        SYSTEM_OVERLAY_CAPABILITIES
          .ownsPresenceRenderer,
      ).toBe(false);
    });

    it("defaults to IDLE", () => {
      expect(
        DEFAULT_SYSTEM_OVERLAY_STATE.state,
      ).toBe(
        SystemOverlayState.IDLE,
      );
    });

    it("defaults runtime to UNKNOWN", () => {
      expect(
        DEFAULT_SYSTEM_OVERLAY_STATE
          .runtime.state,
      ).toBe(
        SystemOverlayRuntimeState.UNKNOWN,
      );
    });

    it("defaults connection to UNKNOWN", () => {
      expect(
        DEFAULT_SYSTEM_OVERLAY_STATE
          .connection.state,
      ).toBe(
        SystemOverlayConnectionState.UNKNOWN,
      );
    });

    it("defaults governance to UNKNOWN", () => {
      expect(
        DEFAULT_SYSTEM_OVERLAY_STATE
          .governance.state,
      ).toBe(
        SystemOverlayGovernanceState.UNKNOWN,
      );
    });

    it("starts without messages", () => {
      expect(
        DEFAULT_SYSTEM_OVERLAY_STATE.messages,
      ).toEqual([]);
    });

    it("defaults attention to NONE", () => {
      expect(
        DEFAULT_SYSTEM_OVERLAY_STATE
          .attention.level,
      ).toBe(
        SystemOverlayAttentionLevel.NONE,
      );
    });

    it("creates a system message", () => {
      const message =
        createSystemOverlayMessage(
          "message-001",
          SystemOverlayMessageType.INFO,
          "System",
          "Runtime initialized.",
          1000,
        );

      expect(message).toEqual({
        id: "message-001",
        type:
          SystemOverlayMessageType.INFO,
        title: "System",
        message:
          "Runtime initialized.",
        timestamp: 1000,
      });
    });

    it("validates a system message", () => {
      expect(
        validateSystemOverlayMessage({
          id: "message-001",
          type:
            SystemOverlayMessageType.INFO,
          title: "System",
          message: "Ready",
          timestamp: 1000,
        }),
      ).toBe(true);
    });

    it("rejects an invalid system message", () => {
      expect(
        validateSystemOverlayMessage({
          id: "",
          type:
            SystemOverlayMessageType.INFO,
          title: "",
          message: "",
          timestamp: Number.NaN,
        }),
      ).toBe(false);
    });

    it("validates a message collection", () => {
      expect(
        validateSystemOverlayMessages([
          {
            id: "message-001",
            type:
              SystemOverlayMessageType.SUCCESS,
            title: "System",
            message: "Ready",
            timestamp: 1000,
          },
        ]),
      ).toBe(true);
    });

    it("validates the capability boundary", () => {
      expect(
        validateSystemOverlayCapabilities(
          SYSTEM_OVERLAY_CAPABILITIES,
        ),
      ).toBe(true);
    });

    it("rejects command execution ownership", () => {
      const invalid = {
        ...SYSTEM_OVERLAY_CAPABILITIES,
        canExecuteCommand: true,
      } as typeof SYSTEM_OVERLAY_CAPABILITIES;

      expect(
        validateSystemOverlayCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects domain ownership", () => {
      const invalid = {
        ...SYSTEM_OVERLAY_CAPABILITIES,
        ownsDomainState: true,
      } as typeof SYSTEM_OVERLAY_CAPABILITIES;

      expect(
        validateSystemOverlayCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("validates the default state", () => {
      expect(
        validateSystemOverlayState(
          DEFAULT_SYSTEM_OVERLAY_STATE,
        ),
      ).toBe(true);
    });

    it("validates the complete contract", () => {
      expect(
        validateSystemOverlayContract(
          SYSTEM_OVERLAY_CONTRACT,
        ),
      ).toBe(true);
    });

    it("rejects an invalid contract identity", () => {
      const invalid =
{
  ...SYSTEM_OVERLAY_CONTRACT,

  id: "INVALID",
} as unknown as SystemOverlayContract;
      expect(
        validateSystemOverlayContract(
          invalid,
        ),
      ).toBe(false);
    });
  },
);

