import {
  describe,
  expect,
  it,
} from "vitest";

import {
  COMMAND_SURFACE_CAPABILITIES,
  COMMAND_SURFACE_CONTRACT,
  COMMAND_SURFACE_CONTRACT_ID,
  DEFAULT_COMMAND_SURFACE_STATE,
  CommandConfirmationPolicy,
  CommandExecutionState,
  CommandIntentType,
  CommandResultType,
  CommandRiskLevel,
  CommandSurfaceLayer,
  CommandTargetType,
  canCommandExecuteDomainLogic,
  canCommandRequestExecution,
  commandSurfaceOwnsExecutionEngine,
  createCommandIntent,
  createCommandTarget,
  createEmptyCommandTarget,
  validateCommandSurfaceCapabilities,
  validateCommandSurfaceContract,
  validateCommandSurfaceState,
  validateCommandTarget,
} from "../CommandSurfaceContract";

describe(
  "MCK-UI-SCREEN-001.4 â€” Command Surface Contract",
  () => {
    it("defines the canonical contract identity", () => {
      expect(
        COMMAND_SURFACE_CONTRACT_ID,
      ).toBe(
        "MCK-UI-SCREEN-001.4",
      );

      expect(
        COMMAND_SURFACE_CONTRACT.schemaVersion,
      ).toBe("1.0");
    });

    it("defines Command as the command layer", () => {
      expect(
        COMMAND_SURFACE_CONTRACT.layer,
      ).toBe(
        CommandSurfaceLayer.COMMAND,
      );

      expect(
        COMMAND_SURFACE_CONTRACT.required,
      ).toBe(true);
    });

    it("can consume Context", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .canConsumeContext,
      ).toBe(true);
    });

    it("can represent intent", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .canRepresentIntent,
      ).toBe(true);
    });

    it("can request execution", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .canRequestExecution,
      ).toBe(true);

      expect(
  canCommandRequestExecution(
    COMMAND_SURFACE_CAPABILITIES,
  ),
).toBe(true);
    });

    it("cannot execute domain logic", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .canExecuteDomainLogic,
      ).toBe(false);

      expect(
  canCommandExecuteDomainLogic(
    COMMAND_SURFACE_CAPABILITIES,
  ),
).toBe(false);
    });

    it("does not own execution engine", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .ownsExecutionEngine,
      ).toBe(false);

      expect(
  commandSurfaceOwnsExecutionEngine(
    COMMAND_SURFACE_CAPABILITIES,
  ),
).toBe(false);
    });

    it("does not own Reality renderer", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .ownsRealityRenderer,
      ).toBe(false);
    });

    it("does not own Presence renderer", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .ownsPresenceRenderer,
      ).toBe(false);
    });

    it("does not own Intelligence decisions", () => {
      expect(
        COMMAND_SURFACE_CAPABILITIES
          .ownsIntelligenceDecision,
      ).toBe(false);
    });

    it("starts without an intent", () => {
      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .intent,
      ).toBeNull();
    });

    it("starts without a command target", () => {
      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .target.type,
      ).toBe(
        CommandTargetType.NONE,
      );

      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .target.id,
      ).toBeNull();

      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .target.label,
      ).toBeNull();
    });

    it("starts with low risk", () => {
      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .risk.level,
      ).toBe(
        CommandRiskLevel.LOW,
      );

      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .risk.confirmation,
      ).toBe(
        CommandConfirmationPolicy.NONE,
      );
    });

    it("starts in IDLE execution state", () => {
      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .execution.state,
      ).toBe(
        CommandExecutionState.IDLE,
      );

      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .execution.executionRequested,
      ).toBe(false);
    });

    it("starts without a result", () => {
      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .result.type,
      ).toBe(
        CommandResultType.NONE,
      );

      expect(
        DEFAULT_COMMAND_SURFACE_STATE
          .result.message,
      ).toBeNull();
    });

    it("creates a command intent", () => {
      const intent =
        createCommandIntent(
          CommandIntentType.EXECUTE,
          "execute-route",
          "Execute Route",
          "USER",
        );

      expect(intent).toEqual({
        type:
          CommandIntentType.EXECUTE,
        id: "execute-route",
        label: "Execute Route",
        source: "USER",
      });
    });

    it("creates a command target", () => {
      const target =
        createCommandTarget(
          CommandTargetType.ROUTE,
          "route-001",
          "Route 001",
        );

      expect(target).toEqual({
        type:
          CommandTargetType.ROUTE,
        id: "route-001",
        label: "Route 001",
      });
    });

    it("creates an empty command target", () => {
      expect(
        createEmptyCommandTarget(),
      ).toEqual({
        type:
          CommandTargetType.NONE,
        id: null,
        label: null,
      });
    });

    it("validates the capability boundary", () => {
      expect(
        validateCommandSurfaceCapabilities(
          COMMAND_SURFACE_CAPABILITIES,
        ),
      ).toBe(true);
    });

    it("validates the default target", () => {
      expect(
        validateCommandTarget(
          DEFAULT_COMMAND_SURFACE_STATE
            .target,
        ),
      ).toBe(true);
    });

    it("validates the default state", () => {
      expect(
        validateCommandSurfaceState(
          DEFAULT_COMMAND_SURFACE_STATE,
        ),
      ).toBe(true);
    });

    it("validates the complete contract", () => {
      expect(
        validateCommandSurfaceContract(
          COMMAND_SURFACE_CONTRACT,
        ),
      ).toBe(true);
    });

    it("rejects domain execution ownership", () => {
      const invalid = {
        ...COMMAND_SURFACE_CAPABILITIES,
        canExecuteDomainLogic: true,
      } as typeof COMMAND_SURFACE_CAPABILITIES;

      expect(
        validateCommandSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects execution engine ownership", () => {
      const invalid = {
        ...COMMAND_SURFACE_CAPABILITIES,
        ownsExecutionEngine: true,
      } as typeof COMMAND_SURFACE_CAPABILITIES;

      expect(
        validateCommandSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects Reality ownership", () => {
      const invalid = {
        ...COMMAND_SURFACE_CAPABILITIES,
        ownsRealityRenderer: true,
      } as typeof COMMAND_SURFACE_CAPABILITIES;

      expect(
        validateCommandSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects Presence ownership", () => {
      const invalid = {
        ...COMMAND_SURFACE_CAPABILITIES,
        ownsPresenceRenderer: true,
      } as typeof COMMAND_SURFACE_CAPABILITIES;

      expect(
        validateCommandSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects an invalid empty target", () => {
      const invalid = {
        type:
          CommandTargetType.NONE,
        id: "invalid",
        label: null,
      };

      expect(
        validateCommandTarget(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects execution without intent", () => {
      const invalid = {
        ...DEFAULT_COMMAND_SURFACE_STATE,

        execution: {
          ...DEFAULT_COMMAND_SURFACE_STATE.execution,
          state:
            CommandExecutionState.QUEUED,
          executionRequested: true,
        },
      };

      expect(
        validateCommandSurfaceState(
          invalid,
        ),
      ).toBe(false);
    });

    it("accepts an execution request with intent", () => {
      const valid = {
        ...DEFAULT_COMMAND_SURFACE_STATE,

        intent:
          createCommandIntent(
            CommandIntentType.EXECUTE,
            "execute-route",
            "Execute Route",
            "USER",
          ),

        execution: {
          ...DEFAULT_COMMAND_SURFACE_STATE.execution,
          state:
            CommandExecutionState.QUEUED,
          executionRequested: true,
        },
      };

      expect(
        validateCommandSurfaceState(
          valid,
        ),
      ).toBe(true);
    });
  },
);

