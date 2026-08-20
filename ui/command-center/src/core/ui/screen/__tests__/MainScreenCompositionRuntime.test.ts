import {
  describe,
  expect,
  it,
} from "vitest";

import {
  MAIN_SCREEN_COMPOSITION_RUNTIME_ID,
  MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION,
  MAIN_SCREEN_LAYER_ORDER,

  createMainScreenCompositionRuntime,

  activateMainScreenSurface,
  deactivateMainScreenSurface,

  setMainScreenVisualState,
  setMainScreenResponsiveMode,

  getMainScreenLayerIndex,

  isMainScreenLayerAbove,
  isMainScreenLayerBelow,

  validateMainScreenCompositionRuntime,
} from "../MainScreenCompositionRuntime";

import {
  MainScreenLayer,
  MainScreenSurface,
  MainScreenVisualState,
  MainScreenResponsiveMode,
} from "../MainScreenCompositionContract";


describe(
  "MCK-UI-SCREEN-002 — Main Screen Composition Runtime",
  () => {

    it("defines the canonical runtime identity", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      expect(runtime.runtimeId).toBe(
        MAIN_SCREEN_COMPOSITION_RUNTIME_ID,
      );

      expect(runtime.schemaVersion).toBe(
        MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION,
      );
    });


    it("creates a valid default runtime", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      expect(
        validateMainScreenCompositionRuntime(
          runtime,
        ),
      ).toBe(true);
    });


    it("starts without an active surface", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      expect(runtime.activeSurface).toBeNull();

      expect(
        runtime.state.activeSurface,
      ).toBeNull();
    });


    it("starts in IDLE visual state", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      expect(runtime.visualState).toBe(
        MainScreenVisualState.IDLE,
      );

      expect(
        runtime.state.visualState,
      ).toBe(
        MainScreenVisualState.IDLE,
      );
    });


    it("starts in desktop responsive mode", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      expect(runtime.responsiveMode).toBe(
        MainScreenResponsiveMode.DESKTOP,
      );
    });


    it("defines the canonical six-layer order", () => {
      expect(MAIN_SCREEN_LAYER_ORDER).toEqual([
        MainScreenLayer.REALITY,
        MainScreenLayer.PRESENCE,
        MainScreenLayer.CONTEXT,
        MainScreenLayer.COMMAND,
        MainScreenLayer.INTELLIGENCE,
        MainScreenLayer.SYSTEM,
      ]);
    });


    it("keeps Reality as the deepest layer", () => {
      expect(
        getMainScreenLayerIndex(
          MainScreenLayer.REALITY,
        ),
      ).toBe(0);
    });


    it("keeps System as the highest layer", () => {
      expect(
        getMainScreenLayerIndex(
          MainScreenLayer.SYSTEM,
        ),
      ).toBe(5);
    });


    it("recognizes Intelligence above Command", () => {
      expect(
        isMainScreenLayerAbove(
          MainScreenLayer.INTELLIGENCE,
          MainScreenLayer.COMMAND,
        ),
      ).toBe(true);
    });


    it("recognizes Command below Intelligence", () => {
      expect(
        isMainScreenLayerBelow(
          MainScreenLayer.COMMAND,
          MainScreenLayer.INTELLIGENCE,
        ),
      ).toBe(true);
    });


    it("activates a screen surface", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const next =
        activateMainScreenSurface(
          runtime,
          MainScreenSurface.COMMAND,
        );

      expect(next.activeSurface).toBe(
        MainScreenSurface.COMMAND,
      );

      expect(
        next.state.activeSurface,
      ).toBe(
        MainScreenSurface.COMMAND,
      );

      expect(next.visualState).toBe(
        MainScreenVisualState.ACTIVE,
      );

      expect(
        validateMainScreenCompositionRuntime(
          next,
        ),
      ).toBe(true);
    });


    it("deactivates the active surface", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const active =
        activateMainScreenSurface(
          runtime,
          MainScreenSurface.INTELLIGENCE,
        );

      const next =
        deactivateMainScreenSurface(
          active,
        );

      expect(next.activeSurface).toBeNull();

      expect(
        next.state.activeSurface,
      ).toBeNull();

      expect(next.visualState).toBe(
        MainScreenVisualState.IDLE,
      );
    });


    it("changes visual state", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const active =
        activateMainScreenSurface(
          runtime,
          MainScreenSurface.COMMAND,
        );

      const next =
        setMainScreenVisualState(
          active,
          MainScreenVisualState.ALERT,
        );

      expect(next.visualState).toBe(
        MainScreenVisualState.ALERT,
      );

      expect(
        next.state.visualState,
      ).toBe(
        MainScreenVisualState.ALERT,
      );

      expect(
        validateMainScreenCompositionRuntime(
          next,
        ),
      ).toBe(true);
    });


    it("changes responsive mode", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const next =
        setMainScreenResponsiveMode(
          runtime,
          MainScreenResponsiveMode.MOBILE,
        );

      expect(next.responsiveMode).toBe(
        MainScreenResponsiveMode.MOBILE,
      );

      expect(
        next.state.responsiveMode,
      ).toBe(
        MainScreenResponsiveMode.MOBILE,
      );

      expect(
        validateMainScreenCompositionRuntime(
          next,
        ),
      ).toBe(true);
    });


    it("does not mutate the previous runtime when activating", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      activateMainScreenSurface(
        runtime,
        MainScreenSurface.CONTEXT,
      );

      expect(runtime.activeSurface).toBeNull();

      expect(runtime.visualState).toBe(
        MainScreenVisualState.IDLE,
      );
    });


    it("does not mutate previous runtime when changing visual state", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const active =
        activateMainScreenSurface(
          runtime,
          MainScreenSurface.COMMAND,
        );

      setMainScreenVisualState(
        active,
        MainScreenVisualState.ALERT,
      );

      expect(active.visualState).toBe(
        MainScreenVisualState.ACTIVE,
      );
    });


    it("does not mutate previous runtime when changing responsive mode", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      setMainScreenResponsiveMode(
        runtime,
        MainScreenResponsiveMode.TABLET,
      );

      expect(runtime.responsiveMode).toBe(
        MainScreenResponsiveMode.DESKTOP,
      );
    });


    it("rejects corrupted runtime identity", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const invalid =
        {
          ...runtime,
          runtimeId: "INVALID",
        } as unknown as typeof runtime;


      expect(
        validateMainScreenCompositionRuntime(
          invalid,
        ),
      ).toBe(false);
    });


    it("rejects corrupted layer ordering", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const invalid =
        {
          ...runtime,
          layerOrder: [
            MainScreenLayer.SYSTEM,
            ...MAIN_SCREEN_LAYER_ORDER.slice(1),
          ],
        } as unknown as typeof runtime;


      expect(
        validateMainScreenCompositionRuntime(
          invalid,
        ),
      ).toBe(false);
    });


    it("rejects inconsistent active surface state", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const invalid =
        {
          ...runtime,
          activeSurface:
            MainScreenSurface.COMMAND,
        } as unknown as typeof runtime;


      expect(
        validateMainScreenCompositionRuntime(
          invalid,
        ),
      ).toBe(false);
    });


    it("rejects inconsistent visual state", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const invalid =
        {
          ...runtime,
          visualState:
            MainScreenVisualState.ACTIVE,
        } as unknown as typeof runtime;


      expect(
        validateMainScreenCompositionRuntime(
          invalid,
        ),
      ).toBe(false);
    });


    it("rejects inconsistent responsive state", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      const invalid =
        {
          ...runtime,
          responsiveMode:
            MainScreenResponsiveMode.MOBILE,
        } as unknown as typeof runtime;


      expect(
        validateMainScreenCompositionRuntime(
          invalid,
        ),
      ).toBe(false);
    });


    it("preserves canonical composition contract", () => {
      const runtime =
        createMainScreenCompositionRuntime();

      expect(
        runtime.composition.id,
      ).toBe(
        "MCK-UI-SCREEN-001.1",
      );

      expect(
        runtime.composition.schemaVersion,
      ).toBe("1.0");


      expect(
        validateMainScreenCompositionRuntime(
          runtime,
        ),
      ).toBe(true);
    });

  },
);