/**
 * MysticOS — Main Screen Composition Runtime
 *
 * MCK-UI-SCREEN-002
 *
 * Runtime reconciliation with:
 * MCK-UI-SCREEN-001.1
 * MainScreenCompositionContract
 *
 * ARCHITECTURAL RULE
 * ------------------
 * MainScreenCompositionContract.ts is the canonical
 * composition source of truth.
 *
 * This runtime owns only:
 * - runtime identity
 * - runtime state
 * - immutable transitions
 * - runtime validation
 *
 * The runtime MUST NOT redefine the canonical screen
 * composition independently.
 */

import {
  MAIN_SCREEN_COMPOSITION_CONTRACT,
  MAIN_SCREEN_COMPOSITION_ID,
  MAIN_SCREEN_COMPOSITION_SCHEMA_VERSION,
  MAIN_SCREEN_RESPONSIVE_CONTRACTS,
  MAIN_SCREEN_SURFACES,
  DEFAULT_MAIN_SCREEN_STATE,

  MainScreenLayer,
  MainScreenSurface,
  MainScreenVisualState,
  MainScreenResponsiveMode,

  type MainScreenCompositionContract,
  type MainScreenStateContract,
} from "./MainScreenCompositionContract";

/* -------------------------------------------------------------------------- */
/* Runtime identity                                                           */
/* -------------------------------------------------------------------------- */

export const MAIN_SCREEN_COMPOSITION_RUNTIME_ID =
  "mystic-os.main-screen-composition-runtime" as const;

export const MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION =
  "1.0" as const;

/**
 * Backward-compatible runtime version alias.
 */
export const MAIN_SCREEN_COMPOSITION_RUNTIME_VERSION =
  MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION;

/* -------------------------------------------------------------------------- */
/* Canonical layer order                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Canonical layer order is inherited directly from
 * MainScreenCompositionContract.ts.
 *
 * No duplicated runtime layer model is permitted.
 */
export const MAIN_SCREEN_LAYER_ORDER:
  readonly MainScreenLayer[] =
  Object.freeze([
    MainScreenLayer.REALITY,
    MainScreenLayer.PRESENCE,
    MainScreenLayer.CONTEXT,
    MainScreenLayer.COMMAND,
    MainScreenLayer.INTELLIGENCE,
    MainScreenLayer.SYSTEM,
  ]);

/* -------------------------------------------------------------------------- */
/* Runtime state                                                              */
/* -------------------------------------------------------------------------- */

export interface MainScreenCompositionRuntimeState
  extends MainScreenStateContract {
  readonly activeSurface:
    | MainScreenSurface
    | null;

  readonly visualState:
    MainScreenVisualState;

  readonly responsiveMode:
    MainScreenResponsiveMode;
}

/* -------------------------------------------------------------------------- */
/* Runtime contract                                                           */
/* -------------------------------------------------------------------------- */

export interface MainScreenCompositionRuntimeContract {
  readonly runtimeId:
    typeof MAIN_SCREEN_COMPOSITION_RUNTIME_ID;

  readonly schemaVersion:
    typeof MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION;

  /**
   * Compatibility alias.
   */
  readonly runtimeVersion:
    typeof MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION;

  /**
   * Canonical composition.
   */
  readonly composition:
    MainScreenCompositionContract;

  /**
   * Immutable runtime state.
   */
  readonly state:
    MainScreenCompositionRuntimeState;

  /**
   * Convenience state projections.
   */
  readonly activeSurface:
    MainScreenSurface | null;

  readonly visualState:
    MainScreenVisualState;

  readonly responsiveMode:
    MainScreenResponsiveMode;

  /**
   * Canonical layer projection.
   */
  readonly layerOrder:
    readonly MainScreenLayer[];

  activateSurface(
    surface: MainScreenSurface,
  ):
    MainScreenCompositionRuntimeContract;

  deactivateSurface():
    MainScreenCompositionRuntimeContract;

  setVisualState(
    visualState: MainScreenVisualState,
  ):
    MainScreenCompositionRuntimeContract;

  setResponsiveMode(
    responsiveMode: MainScreenResponsiveMode,
  ):
    MainScreenCompositionRuntimeContract;

  isValid(): boolean;

  getLayer(
    layer: MainScreenLayer,
  ):
    MainScreenLayerDefinition | null;

  isAbove(
    upper: MainScreenLayer,
    lower: MainScreenLayer,
  ): boolean;

  isBelow(
    lower: MainScreenLayer,
    upper: MainScreenLayer,
  ): boolean;
}

/* -------------------------------------------------------------------------- */
/* Runtime layer definition                                                   */
/* -------------------------------------------------------------------------- */

export interface MainScreenLayerDefinition {
  readonly layer: MainScreenLayer;
  readonly zIndex: number;
  readonly name: string;
}

/**
 * Runtime projection of the canonical layer model.
 *
 * The values are derived from MainScreenLayer.
 */
export const MAIN_SCREEN_LAYER_DEFINITIONS:
  readonly MainScreenLayerDefinition[] =
  Object.freeze([
    {
      layer: MainScreenLayer.REALITY,
      zIndex: MainScreenLayer.REALITY,
      name: "Reality",
    },
    {
      layer: MainScreenLayer.PRESENCE,
      zIndex: MainScreenLayer.PRESENCE,
      name: "Presence",
    },
    {
      layer: MainScreenLayer.CONTEXT,
      zIndex: MainScreenLayer.CONTEXT,
      name: "Context",
    },
    {
      layer: MainScreenLayer.COMMAND,
      zIndex: MainScreenLayer.COMMAND,
      name: "Command",
    },
    {
      layer: MainScreenLayer.INTELLIGENCE,
      zIndex: MainScreenLayer.INTELLIGENCE,
      name: "Intelligence",
    },
    {
      layer: MainScreenLayer.SYSTEM,
      zIndex: MainScreenLayer.SYSTEM,
      name: "System",
    },
  ]);

/* -------------------------------------------------------------------------- */
/* Default state                                                              */
/* -------------------------------------------------------------------------- */

export const DEFAULT_MAIN_SCREEN_COMPOSITION_RUNTIME_STATE:
  MainScreenCompositionRuntimeState =
  Object.freeze({
    visualState:
      DEFAULT_MAIN_SCREEN_STATE.visualState,

    activeSurface:
      DEFAULT_MAIN_SCREEN_STATE.activeSurface,

    responsiveMode:
      DEFAULT_MAIN_SCREEN_STATE.responsiveMode,
  });

/* -------------------------------------------------------------------------- */
/* Internal helpers                                                           */
/* -------------------------------------------------------------------------- */

function cloneState(
  state: MainScreenCompositionRuntimeState,
): MainScreenCompositionRuntimeState {
  return {
    visualState: state.visualState,
    activeSurface: state.activeSurface,
    responsiveMode: state.responsiveMode,
  };
}

function cloneDefaultState():
  MainScreenCompositionRuntimeState {
  return cloneState(
    DEFAULT_MAIN_SCREEN_COMPOSITION_RUNTIME_STATE,
  );
}

function createInitialState(
  state?: Partial<MainScreenCompositionRuntimeState>,
): MainScreenCompositionRuntimeState {
  return {
    ...cloneDefaultState(),
    ...state,
  };
}

/* -------------------------------------------------------------------------- */
/* Runtime factory                                                            */
/* -------------------------------------------------------------------------- */

export function createMainScreenCompositionRuntime(
  state?: Partial<MainScreenCompositionRuntimeState>,
):
  MainScreenCompositionRuntimeContract {
  return createRuntime(
    createInitialState(state),
  );
}

/* -------------------------------------------------------------------------- */
/* Runtime implementation                                                     */
/* -------------------------------------------------------------------------- */

function createRuntime(
  state: MainScreenCompositionRuntimeState,
):
  MainScreenCompositionRuntimeContract {
  const runtime =
    {} as MainScreenCompositionRuntimeContract;

  Object.assign(runtime, {
    runtimeId:
      MAIN_SCREEN_COMPOSITION_RUNTIME_ID,

    schemaVersion:
      MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION,

    runtimeVersion:
      MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION,

    /**
     * IMPORTANT:
     *
     * This is the canonical object imported from
     * MainScreenCompositionContract.ts.
     */
    composition:
      MAIN_SCREEN_COMPOSITION_CONTRACT,

    state:
      cloneState(state),

    activeSurface:
      state.activeSurface,

    visualState:
      state.visualState,

    responsiveMode:
      state.responsiveMode,

    layerOrder:
      MAIN_SCREEN_LAYER_ORDER,

    activateSurface(
      surface: MainScreenSurface,
    ):
      MainScreenCompositionRuntimeContract {
      if (
        !Object.values(
          MainScreenSurface,
        ).includes(surface)
      ) {
        return runtime;
      }

      return createRuntime({
        ...runtime.state,

        activeSurface:
          surface,

        visualState:
          MainScreenVisualState.ACTIVE,
      });
    },

    deactivateSurface():
      MainScreenCompositionRuntimeContract {
      return createRuntime({
        ...runtime.state,

        activeSurface:
          null,

        visualState:
          MainScreenVisualState.IDLE,
      });
    },

    setVisualState(
      visualState: MainScreenVisualState,
    ):
      MainScreenCompositionRuntimeContract {
      return createRuntime({
        ...runtime.state,
        visualState,
      });
    },

    setResponsiveMode(
      responsiveMode: MainScreenResponsiveMode,
    ):
      MainScreenCompositionRuntimeContract {
      return createRuntime({
        ...runtime.state,
        responsiveMode,
      });
    },

    isValid():
      boolean {
      return validateMainScreenCompositionRuntime(
        runtime,
      );
    },

    getLayer(
      layer: MainScreenLayer,
    ):
      MainScreenLayerDefinition | null {
      return (
        MAIN_SCREEN_LAYER_DEFINITIONS.find(
          definition =>
            definition.layer === layer,
        ) ?? null
      );
    },

    isAbove(
      upper: MainScreenLayer,
      lower: MainScreenLayer,
    ):
      boolean {
      return isMainScreenLayerAbove(
        upper,
        lower,
      );
    },

    isBelow(
      lower: MainScreenLayer,
      upper: MainScreenLayer,
    ):
      boolean {
      return isMainScreenLayerBelow(
        lower,
        upper,
      );
    },
  });

  return runtime;
}

/* -------------------------------------------------------------------------- */
/* Layer helpers                                                              */
/* -------------------------------------------------------------------------- */

export function getMainScreenLayerIndex(
  layer: MainScreenLayer,
): number {
  return MAIN_SCREEN_LAYER_ORDER.indexOf(
    layer,
  );
}

export function getMainScreenLayer(
  layer: MainScreenLayer,
):
  MainScreenLayerDefinition | null {
  return (
    MAIN_SCREEN_LAYER_DEFINITIONS.find(
      definition =>
        definition.layer === layer,
    ) ?? null
  );
}

export function isMainScreenLayerAbove(
  upper: MainScreenLayer,
  lower: MainScreenLayer,
): boolean {
  const upperIndex =
    getMainScreenLayerIndex(upper);

  const lowerIndex =
    getMainScreenLayerIndex(lower);

  if (
    upperIndex === -1 ||
    lowerIndex === -1
  ) {
    return false;
  }

  return upperIndex > lowerIndex;
}

export function isMainScreenLayerBelow(
  lower: MainScreenLayer,
  upper: MainScreenLayer,
): boolean {
  const lowerIndex =
    getMainScreenLayerIndex(lower);

  const upperIndex =
    getMainScreenLayerIndex(upper);

  if (
    lowerIndex === -1 ||
    upperIndex === -1
  ) {
    return false;
  }

  return lowerIndex < upperIndex;
}

/* -------------------------------------------------------------------------- */
/* Runtime transitions                                                        */
/* -------------------------------------------------------------------------- */

export function activateMainScreenSurface(
  runtime:
    MainScreenCompositionRuntimeContract,
  surface:
    MainScreenSurface,
):
  MainScreenCompositionRuntimeContract {
  return runtime.activateSurface(
    surface,
  );
}

export function deactivateMainScreenSurface(
  runtime:
    MainScreenCompositionRuntimeContract,
):
  MainScreenCompositionRuntimeContract {
  return runtime.deactivateSurface();
}

export function setMainScreenVisualState(
  runtime:
    MainScreenCompositionRuntimeContract,
  visualState:
    MainScreenVisualState,
):
  MainScreenCompositionRuntimeContract {
  return runtime.setVisualState(
    visualState,
  );
}

export function setMainScreenResponsiveMode(
  runtime:
    MainScreenCompositionRuntimeContract,
  responsiveMode:
    MainScreenResponsiveMode,
):
  MainScreenCompositionRuntimeContract {
  return runtime.setResponsiveMode(
    responsiveMode,
  );
}

/* -------------------------------------------------------------------------- */
/* Runtime validation                                                         */
/* -------------------------------------------------------------------------- */

function validateLayerOrder(
  layerOrder:
    readonly MainScreenLayer[],
): boolean {
  if (
    layerOrder.length !==
    MAIN_SCREEN_LAYER_ORDER.length
  ) {
    return false;
  }

  for (
    let index = 0;
    index <
    MAIN_SCREEN_LAYER_ORDER.length;
    index += 1
  ) {
    if (
      layerOrder[index] !==
      MAIN_SCREEN_LAYER_ORDER[index]
    ) {
      return false;
    }
  }

  return true;
}

function validateRuntimeState(
  state:
    MainScreenCompositionRuntimeState,
): boolean {
  if (
    !Object.values(
      MainScreenVisualState,
    ).includes(
      state.visualState,
    )
  ) {
    return false;
  }

  if (
    !Object.values(
      MainScreenResponsiveMode,
    ).includes(
      state.responsiveMode,
    )
  ) {
    return false;
  }

  if (
    state.activeSurface !== null &&
    !Object.values(
      MainScreenSurface,
    ).includes(
      state.activeSurface,
    )
  ) {
    return false;
  }

  /**
   * ACTIVE without an active surface is invalid.
   */
  if (
    state.activeSurface === null &&
    state.visualState ===
      MainScreenVisualState.ACTIVE
  ) {
    return false;
  }

  return true;
}

function validateCanonicalComposition(
  composition:
    MainScreenCompositionContract,
): boolean {
  if (
    composition !==
    MAIN_SCREEN_COMPOSITION_CONTRACT
  ) {
    return false;
  }

  if (
    composition.schemaVersion !==
    MAIN_SCREEN_COMPOSITION_SCHEMA_VERSION
  ) {
    return false;
  }

  if (
    composition.id !==
    MAIN_SCREEN_COMPOSITION_ID
  ) {
    return false;
  }

  if (
    composition.surfaces !==
    MAIN_SCREEN_SURFACES
  ) {
    return false;
  }

  if (
    composition.responsive !==
    MAIN_SCREEN_RESPONSIVE_CONTRACTS
  ) {
    return false;
  }

  return true;
}

/**
 * Full runtime validator.
 *
 * This intentionally validates BOTH the runtime projection
 * and its nested immutable state.
 */
export function validateMainScreenCompositionRuntime(
  runtime: unknown,
): boolean {
  if (
    runtime === null ||
    typeof runtime !== "object"
  ) {
    return false;
  }

  const candidate =
    runtime as Partial<
      MainScreenCompositionRuntimeContract
    >;

  if (
    candidate.runtimeId !==
    MAIN_SCREEN_COMPOSITION_RUNTIME_ID
  ) {
    return false;
  }

  if (
    candidate.schemaVersion !==
    MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION
  ) {
    return false;
  }

  if (
    candidate.runtimeVersion !==
    MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION
  ) {
    return false;
  }

  if (
    !candidate.composition ||
    !validateCanonicalComposition(
      candidate.composition,
    )
  ) {
    return false;
  }

  if (
    !candidate.state ||
    !validateRuntimeState(
      candidate.state,
    )
  ) {
    return false;
  }

  /**
   * Top-level projections MUST remain synchronized
   * with nested runtime state.
   */
  if (
    candidate.activeSurface !==
    candidate.state.activeSurface
  ) {
    return false;
  }

  if (
    candidate.visualState !==
    candidate.state.visualState
  ) {
    return false;
  }

  if (
    candidate.responsiveMode !==
    candidate.state.responsiveMode
  ) {
    return false;
  }

  if (
    !candidate.layerOrder ||
    !validateLayerOrder(
      candidate.layerOrder,
    )
  ) {
    return false;
  }

  return true;
}

/* -------------------------------------------------------------------------- */
/* Runtime type guard                                                         */
/* -------------------------------------------------------------------------- */

export function isMainScreenCompositionRuntime(
  value: unknown,
):
  value is MainScreenCompositionRuntimeContract {
  return validateMainScreenCompositionRuntime(
    value,
  );
}

/* -------------------------------------------------------------------------- */
/* Canonical composition guard                                                */
/* -------------------------------------------------------------------------- */

export function isCanonicalMainScreenComposition(
  composition: unknown,
):
  composition is MainScreenCompositionContract {
  return (
    composition ===
    MAIN_SCREEN_COMPOSITION_CONTRACT
  );
}

/* -------------------------------------------------------------------------- */
/* Canonical singleton                                                        */
/* -------------------------------------------------------------------------- */

export const MAIN_SCREEN_COMPOSITION_RUNTIME =
  createMainScreenCompositionRuntime();

/* -------------------------------------------------------------------------- */
/* Public reset                                                               */
/* -------------------------------------------------------------------------- */

export function resetMainScreenCompositionRuntime():
  MainScreenCompositionRuntimeContract {
  return createMainScreenCompositionRuntime();
}