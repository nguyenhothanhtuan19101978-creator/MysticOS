import {
  describe,
  expect,
  it,
} from "vitest";

import {
  PRESENCE_LAYER_CONTRACT,
  REALITY_LAYER_CONTRACT,
  REALITY_PRESENCE_LAYER_CONTRACT,
  REALITY_PRESENCE_RELATIONSHIP,
  REALITY_PRESENCE_VISUAL_STATES,
  RealityPresenceLayer,
  RealityPresenceVisualState,
  PresenceSurfaceRole,
  RealitySurfaceRole,
  validatePresenceLayerContract,
  validateRealityLayerContract,
  validateRealityPresenceLayerContract,
  validateRealityPresenceRelationship,
} from "../RealityPresenceLayerContract";

describe(
  "MCK-UI-SCREEN-001.2 â€” Reality / Presence Layer Contract",
  () => {
    it("defines the correct contract identity", () => {
      expect(
        REALITY_PRESENCE_LAYER_CONTRACT.id,
      ).toBe(
        "MCK-UI-SCREEN-001.2",
      );

      expect(
        REALITY_PRESENCE_LAYER_CONTRACT.schemaVersion,
      ).toBe("1.0");
    });

    it("defines Reality as the world layer", () => {
      expect(
        REALITY_LAYER_CONTRACT.layer,
      ).toBe(
        RealityPresenceLayer.REALITY,
      );

      expect(
        REALITY_LAYER_CONTRACT.required,
      ).toBe(true);

      expect(
        REALITY_LAYER_CONTRACT.fullViewport,
      ).toBe(true);
    });

    it("keeps Reality independent from Presence", () => {
      expect(
        REALITY_LAYER_CONTRACT
          .independentFromPresence,
      ).toBe(true);
    });

    it("defines the canonical Reality roles", () => {
      expect(
        REALITY_LAYER_CONTRACT.roles,
      ).toEqual([
        RealitySurfaceRole.WORLD,
        RealitySurfaceRole.SPATIAL_ENVIRONMENT,
        RealitySurfaceRole.TEMPLE,
        RealitySurfaceRole.ATMOSPHERE,
      ]);
    });

    it("defines Presence as an independent visual layer", () => {
      expect(
        PRESENCE_LAYER_CONTRACT.layer,
      ).toBe(
        RealityPresenceLayer.PRESENCE,
      );

      expect(
        PRESENCE_LAYER_CONTRACT.required,
      ).toBe(true);
    });

    it("keeps Presence independent from Reality renderer ownership", () => {
      expect(
        PRESENCE_LAYER_CONTRACT
          .ownsRealityRenderer,
      ).toBe(false);
    });

    it("requires visible Reality for meaningful Presence", () => {
      expect(
        PRESENCE_LAYER_CONTRACT
          .dependsOnRealityVisibility,
      ).toBe(true);

      expect(
        REALITY_PRESENCE_RELATIONSHIP
          .presenceRequiresVisibleReality,
      ).toBe(true);
    });

    it("defines the canonical Presence roles", () => {
      expect(
        PRESENCE_LAYER_CONTRACT.roles,
      ).toEqual([
        PresenceSurfaceRole.AVATAR,
        PresenceSurfaceRole.EYE,
        PresenceSurfaceRole.ATTENTION,
        PresenceSurfaceRole.BEHAVIOR,
      ]);
    });

    it("allows Reality to exist without Presence", () => {
      expect(
        REALITY_PRESENCE_RELATIONSHIP
          .realityRequiresPresence,
      ).toBe(false);
    });

    it("allows Presence to observe Reality", () => {
      expect(
        REALITY_PRESENCE_RELATIONSHIP
          .presenceObservesReality,
      ).toBe(true);
    });

    it("prevents Presence from owning Reality", () => {
      expect(
        REALITY_PRESENCE_RELATIONSHIP
          .presenceOwnsReality,
      ).toBe(false);
    });

    it("defines IDLE visual state", () => {
      const state =
        REALITY_PRESENCE_VISUAL_STATES.find(
          (entry) =>
            entry.state ===
            RealityPresenceVisualState.IDLE,
        );

      expect(state).toBeDefined();
      expect(
        state?.realityVisible,
      ).toBe(true);
      expect(
        state?.presenceVisible,
      ).toBe(true);
      expect(
        state?.presenceAttention,
      ).toBe("LOW");
    });

    it("defines FOCUS visual state", () => {
      const state =
        REALITY_PRESENCE_VISUAL_STATES.find(
          (entry) =>
            entry.state ===
            RealityPresenceVisualState.FOCUS,
        );

      expect(state).toBeDefined();
      expect(
        state?.presenceAttention,
      ).toBe("MEDIUM");
    });

    it("defines ACTIVE visual state", () => {
      const state =
        REALITY_PRESENCE_VISUAL_STATES.find(
          (entry) =>
            entry.state ===
            RealityPresenceVisualState.ACTIVE,
        );

      expect(state).toBeDefined();
      expect(
        state?.presenceAttention,
      ).toBe("HIGH");
    });

    it("defines ALERT visual state", () => {
      const state =
        REALITY_PRESENCE_VISUAL_STATES.find(
          (entry) =>
            entry.state ===
            RealityPresenceVisualState.ALERT,
        );

      expect(state).toBeDefined();
      expect(
        state?.presenceAttention,
      ).toBe("HIGH");
    });

    it("validates Reality contract", () => {
      expect(
        validateRealityLayerContract(
          REALITY_LAYER_CONTRACT,
        ),
      ).toBe(true);
    });

    it("validates Presence contract", () => {
      expect(
        validatePresenceLayerContract(
          PRESENCE_LAYER_CONTRACT,
        ),
      ).toBe(true);
    });

    it("validates layer relationship", () => {
      expect(
        validateRealityPresenceRelationship(
          REALITY_PRESENCE_RELATIONSHIP,
        ),
      ).toBe(true);
    });

    it("validates the complete contract", () => {
      expect(
        validateRealityPresenceLayerContract(
          REALITY_PRESENCE_LAYER_CONTRACT,
        ),
      ).toBe(true);
    });

    it("rejects Reality ownership by Presence", () => {
      const invalid = {
        ...PRESENCE_LAYER_CONTRACT,
        ownsRealityRenderer: true,
      } as typeof PRESENCE_LAYER_CONTRACT;

      expect(
        validatePresenceLayerContract(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects a Presence-owned Reality relationship", () => {
      const invalid = {
        ...REALITY_PRESENCE_RELATIONSHIP,
        presenceOwnsReality: true,
      } as typeof REALITY_PRESENCE_RELATIONSHIP;

      expect(
        validateRealityPresenceRelationship(
          invalid,
        ),
      ).toBe(false);
    });
  },
);

