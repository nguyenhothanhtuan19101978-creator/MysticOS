import {
  describe,
  expect,
  it,
} from "vitest";

import {
  CONTEXT_SURFACE_CAPABILITIES,
  CONTEXT_SURFACE_CONTRACT,
  CONTEXT_SURFACE_CONTRACT_ID,
  DEFAULT_CONTEXT_SURFACE_STATE,
  ContextFocusType,
  ContextInteractionState,
  ContextLocationType,
  ContextSource,
  ContextSurfaceLayer,
  ContextVisibility,
  canContextExecuteCommands,
  contextOwnsPresenceRenderer,
  contextOwnsRealityRenderer,
  createContextFocus,
  createContextLocation,
  createEmptyContextFocus,
  validateContextSurfaceCapabilities,
  validateContextSurfaceContract,
  validateContextSurfaceState,
} from "../ContextSurfaceContract";

describe(
  "MCK-UI-SCREEN-001.3 â€” Context Surface Contract",
  () => {
    it("defines the canonical contract identity", () => {
      expect(
        CONTEXT_SURFACE_CONTRACT_ID,
      ).toBe(
        "MCK-UI-SCREEN-001.3",
      );

      expect(
        CONTEXT_SURFACE_CONTRACT.schemaVersion,
      ).toBe("1.0");
    });

    it("defines Context as the Context layer", () => {
      expect(
        CONTEXT_SURFACE_CONTRACT.layer,
      ).toBe(
        ContextSurfaceLayer.CONTEXT,
      );

      expect(
        CONTEXT_SURFACE_CONTRACT.required,
      ).toBe(true);
    });

    it("can observe Reality", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .canObserveReality,
      ).toBe(true);
    });

    it("can observe Presence", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .canObservePresence,
      ).toBe(true);
    });

    it("can resolve focus", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .canResolveFocus,
      ).toBe(true);
    });

    it("can provide context to Command", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .canProvideCommandContext,
      ).toBe(true);
    });

    it("cannot execute commands", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .canExecuteCommands,
      ).toBe(false);

      expect(
        canContextExecuteCommands(),
      ).toBe(false);
    });

    it("does not own Reality renderer", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .ownsRealityRenderer,
      ).toBe(false);

      expect(
        contextOwnsRealityRenderer(),
      ).toBe(false);
    });

    it("does not own Presence renderer", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .ownsPresenceRenderer,
      ).toBe(false);

      expect(
        contextOwnsPresenceRenderer(),
      ).toBe(false);
    });

    it("does not own Intelligence decisions", () => {
      expect(
        CONTEXT_SURFACE_CAPABILITIES
          .ownsIntelligenceDecision,
      ).toBe(false);
    });

    it("defines the default World location", () => {
      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .location.type,
      ).toBe(
        ContextLocationType.WORLD,
      );

      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .location.source,
      ).toBe(
        ContextSource.REALITY,
      );

      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .location.id,
      ).toBe("mysticos-world");
    });

    it("starts without a focus", () => {
      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .focus.type,
      ).toBe(
        ContextFocusType.NONE,
      );

      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .focus.id,
      ).toBeNull();

      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .focus.label,
      ).toBeNull();
    });

    it("starts in passive interaction state", () => {
      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .interaction.state,
      ).toBe(
        ContextInteractionState.PASSIVE,
      );
    });

    it("never owns command execution", () => {
      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .interaction
          .commandExecutionOwned,
      ).toBe(false);
    });

    it("starts subtly visible", () => {
      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .visibility.visibility,
      ).toBe(
        ContextVisibility.SUBTLE,
      );

      expect(
        DEFAULT_CONTEXT_SURFACE_STATE
          .visibility.visible,
      ).toBe(true);
    });

    it("creates a contextual location", () => {
      const location =
        createContextLocation(
          ContextLocationType.SPACE,
          "command-space",
          "Command Space",
          ContextSource.REALITY,
        );

      expect(location).toEqual({
        type:
          ContextLocationType.SPACE,
        id: "command-space",
        label: "Command Space",
        source:
          ContextSource.REALITY,
      });
    });

    it("creates a contextual focus", () => {
      const focus =
        createContextFocus(
          ContextFocusType.OBJECT,
          "object-001",
          "Command Object",
          ContextSource.USER,
        );

      expect(focus).toEqual({
        type:
          ContextFocusType.OBJECT,
        id: "object-001",
        label: "Command Object",
        source:
          ContextSource.USER,
      });
    });

    it("creates an empty focus", () => {
      expect(
        createEmptyContextFocus(),
      ).toEqual({
        type:
          ContextFocusType.NONE,
        id: null,
        label: null,
        source: null,
      });
    });

    it("validates the capability boundary", () => {
      expect(
        validateContextSurfaceCapabilities(
          CONTEXT_SURFACE_CAPABILITIES,
        ),
      ).toBe(true);
    });

    it("validates the default state", () => {
      expect(
        validateContextSurfaceState(
          DEFAULT_CONTEXT_SURFACE_STATE,
        ),
      ).toBe(true);
    });

    it("validates the complete contract", () => {
      expect(
        validateContextSurfaceContract(
          CONTEXT_SURFACE_CONTRACT,
        ),
      ).toBe(true);
    });

    it("rejects command execution ownership", () => {
      const invalid = {
        ...CONTEXT_SURFACE_CAPABILITIES,
        canExecuteCommands: true,
      } as typeof CONTEXT_SURFACE_CAPABILITIES;

      expect(
        validateContextSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects Reality renderer ownership", () => {
      const invalid = {
        ...CONTEXT_SURFACE_CAPABILITIES,
        ownsRealityRenderer: true,
      } as typeof CONTEXT_SURFACE_CAPABILITIES;

      expect(
        validateContextSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects Presence renderer ownership", () => {
      const invalid = {
        ...CONTEXT_SURFACE_CAPABILITIES,
        ownsPresenceRenderer: true,
      } as typeof CONTEXT_SURFACE_CAPABILITIES;

      expect(
        validateContextSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects an invalid empty focus", () => {
      const invalid = {
        ...DEFAULT_CONTEXT_SURFACE_STATE,
        focus: {
          type: ContextFocusType.NONE,
          id: "invalid",
          label: null,
          source: ContextSource.USER,
        },
      };

      expect(
        validateContextSurfaceState(
          invalid,
        ),
      ).toBe(false);
    });
  },
);

