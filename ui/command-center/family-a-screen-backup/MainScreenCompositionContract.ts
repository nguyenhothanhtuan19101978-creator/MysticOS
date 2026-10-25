/**
 * MCK-UI-SCREEN-001.1
 *
 * Main Screen Composition Contract
 *
 * Defines the architectural boundary of the MysticOS
 * main screen without coupling it to concrete UI components.
 *
 * PRINCIPLES
 * ----------
 * 1. Composition only.
 * 2. No business logic.
 * 3. No domain mutation.
 * 4. No direct runtime orchestration.
 * 5. Reality remains the visual foundation.
 * 6. Presence remains independent from commands.
 * 7. Intelligence is an overlay, not the world itself.
 */

export const MAIN_SCREEN_COMPOSITION_SCHEMA_VERSION =
  "1.0" as const;

export const MAIN_SCREEN_COMPOSITION_ID =
  "MCK-UI-SCREEN-001.1" as const;

/**
 * Visual layers of the MysticOS main screen.
 *
 * Lower numeric values represent deeper visual layers.
 */
export enum MainScreenLayer {
  REALITY = 0,
  PRESENCE = 10,
  CONTEXT = 20,
  COMMAND = 30,
  INTELLIGENCE = 40,
  SYSTEM = 50,
}

/**
 * Canonical screen surfaces.
 */
export enum MainScreenSurface {
  REALITY = "REALITY",
  PRESENCE = "PRESENCE",
  CONTEXT = "CONTEXT",
  COMMAND = "COMMAND",
  INTELLIGENCE = "INTELLIGENCE",
  SYSTEM = "SYSTEM",
}

/**
 * Screen visual states.
 */
export enum MainScreenVisualState {
  IDLE = "IDLE",
  FOCUS = "FOCUS",
  ACTIVE = "ACTIVE",
  ALERT = "ALERT",
}

/**
 * Responsive composition modes.
 */
export enum MainScreenResponsiveMode {
  DESKTOP = "DESKTOP",
  TABLET = "TABLET",
  MOBILE = "MOBILE",
}

/**
 * Visibility policy for a screen surface.
 */
export enum MainScreenVisibility {
  HIDDEN = "HIDDEN",
  SUBTLE = "SUBTLE",
  VISIBLE = "VISIBLE",
  DOMINANT = "DOMINANT",
}

/**
 * Generic screen surface contract.
 */
export interface MainScreenSurfaceContract {
  readonly surface: MainScreenSurface;
  readonly layer: MainScreenLayer;
  readonly required: boolean;
  readonly visibility: MainScreenVisibility;
}

/**
 * Responsive composition contract.
 */
export interface MainScreenResponsiveContract {
  readonly mode: MainScreenResponsiveMode;

  /**
   * Whether the Reality surface may occupy
   * the full viewport.
   */
  readonly fullViewportReality: boolean;

  /**
   * Whether command controls are collapsed.
   */
  readonly compactCommands: boolean;

  /**
   * Whether secondary intelligence is collapsed.
   */
  readonly compactIntelligence: boolean;
}

/**
 * Main screen state contract.
 */
export interface MainScreenStateContract {
  readonly visualState: MainScreenVisualState;

  readonly activeSurface:
    | MainScreenSurface
    | null;

  readonly responsiveMode:
    MainScreenResponsiveMode;
}

/**
 * Complete MysticOS main screen composition contract.
 */
export interface MainScreenCompositionContract {
  readonly schemaVersion: "1.0";

  readonly id: "MCK-UI-SCREEN-001.1";

  readonly name:
    "MysticOS Main Screen Composition";

  readonly surfaces:
    readonly MainScreenSurfaceContract[];

  readonly responsive:
    readonly MainScreenResponsiveContract[];

  readonly state:
    MainScreenStateContract;
}

/**
 * Canonical surface definitions.
 */
export const MAIN_SCREEN_SURFACES:
  readonly MainScreenSurfaceContract[] =
  [
    {
      surface: MainScreenSurface.REALITY,
      layer: MainScreenLayer.REALITY,
      required: true,
      visibility:
        MainScreenVisibility.DOMINANT,
    },

    {
      surface: MainScreenSurface.PRESENCE,
      layer: MainScreenLayer.PRESENCE,
      required: true,
      visibility:
        MainScreenVisibility.VISIBLE,
    },

    {
      surface: MainScreenSurface.CONTEXT,
      layer: MainScreenLayer.CONTEXT,
      required: true,
      visibility:
        MainScreenVisibility.SUBTLE,
    },

    {
      surface: MainScreenSurface.COMMAND,
      layer: MainScreenLayer.COMMAND,
      required: true,
      visibility:
        MainScreenVisibility.SUBTLE,
    },

    {
      surface: MainScreenSurface.INTELLIGENCE,
      layer: MainScreenLayer.INTELLIGENCE,
      required: false,
      visibility:
        MainScreenVisibility.SUBTLE,
    },

    {
      surface: MainScreenSurface.SYSTEM,
      layer: MainScreenLayer.SYSTEM,
      required: false,
      visibility:
        MainScreenVisibility.HIDDEN,
    },
  ];

/**
 * Canonical responsive composition.
 */
export const MAIN_SCREEN_RESPONSIVE_CONTRACTS:
  readonly MainScreenResponsiveContract[] =
  [
    {
      mode: MainScreenResponsiveMode.DESKTOP,

      fullViewportReality: true,

      compactCommands: false,

      compactIntelligence: false,
    },

    {
      mode: MainScreenResponsiveMode.TABLET,

      fullViewportReality: true,

      compactCommands: true,

      compactIntelligence: true,
    },

    {
      mode: MainScreenResponsiveMode.MOBILE,

      fullViewportReality: true,

      compactCommands: true,

      compactIntelligence: true,
    },
  ];

/**
 * Default main screen state.
 */
export const DEFAULT_MAIN_SCREEN_STATE:
  MainScreenStateContract =
  {
    visualState:
      MainScreenVisualState.IDLE,

    activeSurface: null,

    responsiveMode:
      MainScreenResponsiveMode.DESKTOP,
  };

/**
 * Canonical composition contract.
 */
export const MAIN_SCREEN_COMPOSITION_CONTRACT:
  MainScreenCompositionContract =
  {
    schemaVersion:
      MAIN_SCREEN_COMPOSITION_SCHEMA_VERSION,

    id:
      MAIN_SCREEN_COMPOSITION_ID,

    name:
      "MysticOS Main Screen Composition",

    surfaces:
      MAIN_SCREEN_SURFACES,

    responsive:
      MAIN_SCREEN_RESPONSIVE_CONTRACTS,

    state:
      DEFAULT_MAIN_SCREEN_STATE,
  };

/**
 * Retrieve a surface contract.
 */
export function getMainScreenSurface(
  surface: MainScreenSurface,
):
  MainScreenSurfaceContract | undefined {
  return MAIN_SCREEN_SURFACES.find(
    (entry) =>
      entry.surface === surface,
  );
}

/**
 * Retrieve responsive configuration.
 */
export function getMainScreenResponsiveContract(
  mode: MainScreenResponsiveMode,
):
  MainScreenResponsiveContract | undefined {
  return MAIN_SCREEN_RESPONSIVE_CONTRACTS.find(
    (entry) =>
      entry.mode === mode,
  );
}

/**
 * Validate the canonical composition contract.
 *
 * Structural validation only.
 * No React components or runtime state are inspected.
 */
export function validateMainScreenCompositionContract(
  contract:
    MainScreenCompositionContract,
): boolean {
  if (
    contract.schemaVersion !== "1.0"
  ) {
    return false;
  }

  if (
    contract.id !==
    "MCK-UI-SCREEN-001.1"
  ) {
    return false;
  }

  if (
    contract.name !==
    "MysticOS Main Screen Composition"
  ) {
    return false;
  }

  const requiredSurfaces = [
    MainScreenSurface.REALITY,
    MainScreenSurface.PRESENCE,
    MainScreenSurface.CONTEXT,
    MainScreenSurface.COMMAND,
  ];

  for (
    const surface of requiredSurfaces
  ) {
    const entry =
      contract.surfaces.find(
        (candidate) =>
          candidate.surface === surface,
      );

    if (
      !entry ||
      !entry.required
    ) {
      return false;
    }
  }

  return true;
}