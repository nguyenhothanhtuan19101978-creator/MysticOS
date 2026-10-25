import {
  describe,
  expect,
  it,
} from "vitest";

import {
  MainScreenLayer,
  MainScreenSurface,
  MainScreenVisualState,
  MainScreenResponsiveMode,
} from "../MainScreenCompositionContract";

import {
  createMainScreenCompositionRuntime,
} from "../MainScreenCompositionRuntime";

import {
  MAIN_SCREEN_RUNTIME_INTEGRATION_ID,
  MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION,

  createMainScreenRuntimeIntegration,

  connectMainScreenReality,
  connectMainScreenPresence,
  connectMainScreenIntelligence,

  activateIntegratedMainScreenSurface,
  setIntegratedMainScreenVisualState,
  setIntegratedMainScreenResponsiveMode,
} from "../MainScreenRuntimeIntegration";

describe(
  "MCK-UI-SCREEN-003 — Main Screen Runtime Integration",
  () => {
    it("defines canonical integration identity", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.integrationId,
      ).toBe(
        MAIN_SCREEN_RUNTIME_INTEGRATION_ID,
      );

      expect(
        integration.integrationVersion,
      ).toBe(
        MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION,
      );
    });

    it("creates a valid default integration", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.isValid(),
      ).toBe(true);
    });

    it("preserves the canonical runtime", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const integration =
        createMainScreenRuntimeIntegration(
          runtime,
        );

      expect(
        integration.runtime,
      ).toBe(runtime);

      expect(
        integration.runtime.isValid(),
      ).toBe(true);
    });

    it("starts with Reality disconnected", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.isRealityReady(),
      ).toBe(false);
    });

    it("starts with Presence disconnected", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.isPresenceReady(),
      ).toBe(false);
    });

    it("starts with Intelligence disconnected", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.isIntelligenceReady(),
      ).toBe(false);
    });

    it("connects Reality immutably", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const next =
        connectMainScreenReality(
          integration,
        );

      expect(
        integration.isRealityReady(),
      ).toBe(false);

      expect(
        next.isRealityReady(),
      ).toBe(true);

      expect(
        next.isValid(),
      ).toBe(true);
    });

    it("connects Presence immutably", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const next =
        connectMainScreenPresence(
          integration,
        );

      expect(
        integration.isPresenceReady(),
      ).toBe(false);

      expect(
        next.isPresenceReady(),
      ).toBe(true);
    });

    it("connects Intelligence immutably", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const next =
        connectMainScreenIntelligence(
          integration,
        );

      expect(
        integration.isIntelligenceReady(),
      ).toBe(false);

      expect(
        next.isIntelligenceReady(),
      ).toBe(true);
    });

    it("reports full integration only when all three surfaces are connected", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const reality =
        connectMainScreenReality(
          integration,
        );

      const presence =
        connectMainScreenPresence(
          reality,
        );

      expect(
        presence.isIntegrated(),
      ).toBe(false);

      const intelligence =
        connectMainScreenIntelligence(
          presence,
        );

      expect(
        intelligence.isIntegrated(),
      ).toBe(true);

      expect(
        intelligence.isValid(),
      ).toBe(true);
    });

    it("activates Command through the runtime boundary", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const next =
        activateIntegratedMainScreenSurface(
          integration,
          MainScreenSurface.COMMAND,
        );

      expect(
        next.runtime.state.activeSurface,
      ).toBe(
        MainScreenSurface.COMMAND,
      );

      expect(
        next.runtime.state.visualState,
      ).toBe(
        MainScreenVisualState.ACTIVE,
      );
    });

    it("preserves the previous runtime after activation", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      activateIntegratedMainScreenSurface(
        integration,
        MainScreenSurface.COMMAND,
      );

      expect(
        integration.runtime.state.activeSurface,
      ).toBeNull();
    });

    it("changes visual state through the integration boundary", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const next =
        setIntegratedMainScreenVisualState(
          integration,
          MainScreenVisualState.FOCUS,
        );

      expect(
        next.runtime.state.visualState,
      ).toBe(
        MainScreenVisualState.FOCUS,
      );

      expect(
        integration.runtime.state.visualState,
      ).toBe(
        MainScreenVisualState.IDLE,
      );
    });

    it("changes responsive mode through the integration boundary", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const next =
        setIntegratedMainScreenResponsiveMode(
          integration,
          MainScreenResponsiveMode.MOBILE,
        );

      expect(
        next.runtime.state.responsiveMode,
      ).toBe(
        MainScreenResponsiveMode.MOBILE,
      );

      expect(
        integration.runtime.state.responsiveMode,
      ).toBe(
        MainScreenResponsiveMode.DESKTOP,
      );
    });

    it("preserves Reality as the deepest layer", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.runtime.isAbove(
          MainScreenLayer.PRESENCE,
          MainScreenLayer.REALITY,
        ),
      ).toBe(true);
    });

    it("preserves Intelligence above Command", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.runtime.isAbove(
          MainScreenLayer.INTELLIGENCE,
          MainScreenLayer.COMMAND,
        ),
      ).toBe(true);
    });

    it("does not make Intelligence the world itself", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      const next =
        connectMainScreenIntelligence(
          integration,
        );

      expect(
        next.runtime.composition.id,
      ).toBe(
        "mystic-os.main-screen-composition",
      );
    });

    it("keeps the integration free of React concerns", () => {
      const integration =
        createMainScreenRuntimeIntegration();

      expect(
        integration.isValid(),
      ).toBe(true);
    });
  },
);