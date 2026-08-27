import {
  describe,
  expect,
  it,
} from "vitest";

import {
  DEFAULT_MAIN_SCREEN_STATE,
  MAIN_SCREEN_COMPOSITION_CONTRACT,
  MAIN_SCREEN_RESPONSIVE_CONTRACTS,
  MAIN_SCREEN_SURFACES,
  MainScreenLayer,
  MainScreenResponsiveMode,
  MainScreenSurface,
  MainScreenVisualState,
  validateMainScreenCompositionContract,
} from "../MainScreenCompositionContract";


describe(
  "MCK-UI-SCREEN-001.1 — Main Screen Composition Contract",
  () => {

    it("defines the canonical schema", () => {
      expect(
        MAIN_SCREEN_COMPOSITION_CONTRACT.schemaVersion,
      ).toBe("1.0");

      expect(
        MAIN_SCREEN_COMPOSITION_CONTRACT.id,
      ).toBe(
        "mystic-os.main-screen-composition",
      );
    });


    it("defines the canonical screen surfaces", () => {
      expect(
        MAIN_SCREEN_SURFACES,
      ).toHaveLength(6);

      expect(
        MAIN_SCREEN_SURFACES.map(
          (surface) =>
            surface.surface,
        ),
      ).toEqual([
        MainScreenSurface.REALITY,
        MainScreenSurface.PRESENCE,
        MainScreenSurface.CONTEXT,
        MainScreenSurface.COMMAND,
        MainScreenSurface.INTELLIGENCE,
        MainScreenSurface.SYSTEM,
      ]);
    });


    it("keeps reality as the deepest visual layer", () => {
      const reality =
        MAIN_SCREEN_SURFACES.find(
          (surface) =>
            surface.surface ===
            MainScreenSurface.REALITY,
        );

      expect(
        reality?.layer,
      ).toBe(
        MainScreenLayer.REALITY,
      );

      expect(
        reality?.required,
      ).toBe(true);
    });


    it("keeps presence above reality", () => {
      const reality =
        MAIN_SCREEN_SURFACES.find(
          (surface) =>
            surface.surface ===
            MainScreenSurface.REALITY,
        );

      const presence =
        MAIN_SCREEN_SURFACES.find(
          (surface) =>
            surface.surface ===
            MainScreenSurface.PRESENCE,
        );

      expect(
        presence!.layer,
      ).toBeGreaterThan(
        reality!.layer,
      );
    });


    it("requires the primary composition surfaces", () => {
      const requiredSurfaces =
        MAIN_SCREEN_SURFACES
          .filter(
            (surface) =>
              surface.required,
          )
          .map(
            (surface) =>
              surface.surface,
          );

      expect(
        requiredSurfaces,
      ).toEqual(
        expect.arrayContaining([
          MainScreenSurface.REALITY,
          MainScreenSurface.PRESENCE,
          MainScreenSurface.CONTEXT,
          MainScreenSurface.COMMAND,
        ]),
      );
    });


    it("keeps intelligence optional", () => {
      const intelligence =
        MAIN_SCREEN_SURFACES.find(
          (surface) =>
            surface.surface ===
            MainScreenSurface.INTELLIGENCE,
        );

      expect(
        intelligence?.required,
      ).toBe(false);
    });


    it("keeps system overlay optional", () => {
      const system =
        MAIN_SCREEN_SURFACES.find(
          (surface) =>
            surface.surface ===
            MainScreenSurface.SYSTEM,
        );

      expect(
        system?.required,
      ).toBe(false);
    });


    it("defines desktop responsive mode", () => {
      const desktop =
        MAIN_SCREEN_RESPONSIVE_CONTRACTS.find(
          (contract) =>
            contract.mode ===
            MainScreenResponsiveMode.DESKTOP,
        );

      expect(
        desktop,
      ).toBeDefined();

      expect(
        desktop?.fullViewportReality,
      ).toBe(true);

      expect(
        desktop?.compactCommands,
      ).toBe(false);
    });


    it("defines tablet responsive mode", () => {
      const tablet =
        MAIN_SCREEN_RESPONSIVE_CONTRACTS.find(
          (contract) =>
            contract.mode ===
            MainScreenResponsiveMode.TABLET,
        );

      expect(
        tablet,
      ).toBeDefined();

      expect(
        tablet?.fullViewportReality,
      ).toBe(true);

      expect(
        tablet?.compactCommands,
      ).toBe(true);
    });


    it("defines mobile responsive mode", () => {
      const mobile =
        MAIN_SCREEN_RESPONSIVE_CONTRACTS.find(
          (contract) =>
            contract.mode ===
            MainScreenResponsiveMode.MOBILE,
        );

      expect(
        mobile,
      ).toBeDefined();

      expect(
        mobile?.fullViewportReality,
      ).toBe(true);

      expect(
        mobile?.compactCommands,
      ).toBe(true);

      expect(
        mobile?.compactIntelligence,
      ).toBe(true);
    });


    it("uses IDLE as the default visual state", () => {
      expect(
        DEFAULT_MAIN_SCREEN_STATE.visualState,
      ).toBe(
        MainScreenVisualState.IDLE,
      );
    });


    it("starts without an active surface", () => {
      expect(
        DEFAULT_MAIN_SCREEN_STATE.activeSurface,
      ).toBeNull();
    });


    it("defaults to desktop composition", () => {
      expect(
        DEFAULT_MAIN_SCREEN_STATE.responsiveMode,
      ).toBe(
        MainScreenResponsiveMode.DESKTOP,
      );
    });


    it("validates the canonical contract", () => {
      expect(
        validateMainScreenCompositionContract(
          MAIN_SCREEN_COMPOSITION_CONTRACT,
        ),
      ).toBe(true);
    });


    it("rejects an invalid contract identity", () => {
      const invalid = {
        ...MAIN_SCREEN_COMPOSITION_CONTRACT,
        id: "INVALID",
      } as typeof MAIN_SCREEN_COMPOSITION_CONTRACT;

      expect(
        validateMainScreenCompositionContract(
          invalid,
        ),
      ).toBe(false);
    });

  },
);