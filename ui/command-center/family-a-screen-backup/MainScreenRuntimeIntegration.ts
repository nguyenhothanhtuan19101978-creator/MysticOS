/**
 * MysticOS — Main Screen Runtime Integration
 *
 * MCK-UI-SCREEN-003
 *
 * Integration boundary between the canonical Main Screen
 * Composition Runtime and the Reality / Presence /
 * Intelligence surfaces.
 *
 * Architectural rules:
 * - Does not mutate MainScreenCompositionRuntime.
 * - Does not own domain state.
 * - Does not import React.
 * - Preserves MCK-UI-SCREEN-001.1 canonical composition.
 * - Uses MCK-UI-SCREEN-002 as the runtime authority.
 * - Provides immutable integration transitions.
 */

import {
  MainScreenLayer,
  MainScreenSurface,
  MainScreenVisualState,
  MainScreenResponsiveMode,
} from "./MainScreenCompositionContract";

import {
  MAIN_SCREEN_COMPOSITION_RUNTIME_ID,
  MAIN_SCREEN_COMPOSITION_RUNTIME_VERSION,
  createMainScreenCompositionRuntime,
  isMainScreenCompositionRuntime,
} from "./MainScreenCompositionRuntime";
import type { MainScreenCompositionRuntimeContract } from "./MainScreenCompositionRuntime";

/* -------------------------------------------------------------------------- */
/* Identity                                                                   */
/* -------------------------------------------------------------------------- */

export const MAIN_SCREEN_RUNTIME_INTEGRATION_ID =
  "mystic-os.main-screen-runtime-integration";

export const MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION =
  "1.0.0";

/* -------------------------------------------------------------------------- */
/* Domain integration state                                                   */
/* -------------------------------------------------------------------------- */

export interface MainScreenRuntimeIntegrationState {
  readonly realityConnected: boolean;
  readonly presenceConnected: boolean;
  readonly intelligenceConnected: boolean;
}

/* -------------------------------------------------------------------------- */
/* Integration contract                                                       */
/* -------------------------------------------------------------------------- */

export interface MainScreenRuntimeIntegrationContract {
  readonly integrationId: string;
  readonly integrationVersion: string;

  readonly runtime:
    MainScreenCompositionRuntimeContract;

  readonly integration:
    MainScreenRuntimeIntegrationState;

  connectReality():
    MainScreenRuntimeIntegrationContract;

  disconnectReality():
    MainScreenRuntimeIntegrationContract;

  connectPresence():
    MainScreenRuntimeIntegrationContract;

  disconnectPresence():
    MainScreenRuntimeIntegrationContract;

  connectIntelligence():
    MainScreenRuntimeIntegrationContract;

  disconnectIntelligence():
    MainScreenRuntimeIntegrationContract;

  activateSurface(
    surface: MainScreenSurface,
  ):
    MainScreenRuntimeIntegrationContract;

  setVisualState(
    visualState: MainScreenVisualState,
  ):
    MainScreenRuntimeIntegrationContract;

  setResponsiveMode(
    responsiveMode: MainScreenResponsiveMode,
  ):
    MainScreenRuntimeIntegrationContract;

  isValid(): boolean;

  isRealityReady(): boolean;

  isPresenceReady(): boolean;

  isIntelligenceReady(): boolean;

  isIntegrated(): boolean;
}

/* -------------------------------------------------------------------------- */
/* Default integration state                                                  */
/* -------------------------------------------------------------------------- */

export const DEFAULT_MAIN_SCREEN_RUNTIME_INTEGRATION_STATE:
  MainScreenRuntimeIntegrationState =
  Object.freeze({
    realityConnected: false,
    presenceConnected: false,
    intelligenceConnected: false,
  });

/* -------------------------------------------------------------------------- */
/* Internal helpers                                                           */
/* -------------------------------------------------------------------------- */

function cloneIntegrationState(
  state: MainScreenRuntimeIntegrationState,
): MainScreenRuntimeIntegrationState {
  return {
    realityConnected:
      state.realityConnected,

    presenceConnected:
      state.presenceConnected,

    intelligenceConnected:
      state.intelligenceConnected,
  };
}

/* -------------------------------------------------------------------------- */
/* Factory                                                                    */
/* -------------------------------------------------------------------------- */

export function createMainScreenRuntimeIntegration(
  runtime:
    MainScreenCompositionRuntimeContract =
      createMainScreenCompositionRuntime(),

  integrationState:
    Partial<MainScreenRuntimeIntegrationState> = {},
):
  MainScreenRuntimeIntegrationContract {
  const initialIntegrationState:
    MainScreenRuntimeIntegrationState = {
    ...DEFAULT_MAIN_SCREEN_RUNTIME_INTEGRATION_STATE,
    ...integrationState,
  };

  return createIntegration(
    runtime,
    initialIntegrationState,
  );
}

/* -------------------------------------------------------------------------- */
/* Implementation                                                             */
/* -------------------------------------------------------------------------- */

function createIntegration(
  runtime:
    MainScreenCompositionRuntimeContract,

  integration:
    MainScreenRuntimeIntegrationState,
):
  MainScreenRuntimeIntegrationContract {
  const instance:
    MainScreenRuntimeIntegrationContract = {
    integrationId:
      MAIN_SCREEN_RUNTIME_INTEGRATION_ID,

    integrationVersion:
      MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION,

    runtime,

    integration:
      cloneIntegrationState(integration),

    connectReality():
      MainScreenRuntimeIntegrationContract {
      return createIntegration(
        runtime,
        {
          ...integration,
          realityConnected: true,
        },
      );
    },

    disconnectReality():
      MainScreenRuntimeIntegrationContract {
      return createIntegration(
        runtime,
        {
          ...integration,
          realityConnected: false,
        },
      );
    },

    connectPresence():
      MainScreenRuntimeIntegrationContract {
      return createIntegration(
        runtime,
        {
          ...integration,
          presenceConnected: true,
        },
      );
    },

    disconnectPresence():
      MainScreenRuntimeIntegrationContract {
      return createIntegration(
        runtime,
        {
          ...integration,
          presenceConnected: false,
        },
      );
    },

    connectIntelligence():
      MainScreenRuntimeIntegrationContract {
      return createIntegration(
        runtime,
        {
          ...integration,
          intelligenceConnected: true,
        },
      );
    },

    disconnectIntelligence():
      MainScreenRuntimeIntegrationContract {
      return createIntegration(
        runtime,
        {
          ...integration,
          intelligenceConnected: false,
        },
      );
    },

    activateSurface(
      surface: MainScreenSurface,
    ):
      MainScreenRuntimeIntegrationContract {
      const nextRuntime =
        runtime.activateSurface(
          surface,
        );

      return createIntegration(
        nextRuntime,
        integration,
      );
    },

    setVisualState(
      visualState:
        MainScreenVisualState,
    ):
      MainScreenRuntimeIntegrationContract {
      const nextRuntime =
        runtime.setVisualState(
          visualState,
        );

      return createIntegration(
        nextRuntime,
        integration,
      );
    },

    setResponsiveMode(
      responsiveMode:
        MainScreenResponsiveMode,
    ):
      MainScreenRuntimeIntegrationContract {
      const nextRuntime =
        runtime.setResponsiveMode(
          responsiveMode,
        );

      return createIntegration(
        nextRuntime,
        integration,
      );
    },

    isValid(): boolean {
      return validateIntegration(
        instance,
      );
    },

    isRealityReady(): boolean {
      return (
        integration.realityConnected
      );
    },

    isPresenceReady(): boolean {
      return (
        integration.presenceConnected
      );
    },

    isIntelligenceReady(): boolean {
      return (
        integration.intelligenceConnected
      );
    },

    isIntegrated(): boolean {
      return (
        integration.realityConnected &&
        integration.presenceConnected &&
        integration.intelligenceConnected
      );
    },
  };

  return instance;
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

function validateIntegration(
  integration:
    MainScreenRuntimeIntegrationContract,
): boolean {
  if (
    integration.integrationId !==
    MAIN_SCREEN_RUNTIME_INTEGRATION_ID
  ) {
    return false;
  }

  if (
    integration.integrationVersion !==
    MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION
  ) {
    return false;
  }

  if (
    !isMainScreenCompositionRuntime(
      integration.runtime,
    )
  ) {
    return false;
  }

  if (
    !integration.runtime.isValid()
  ) {
    return false;
  }

  if (
    integration.runtime.runtimeId !==
    MAIN_SCREEN_COMPOSITION_RUNTIME_ID
  ) {
    return false;
  }

  if (
    integration.runtime.runtimeVersion !==
    MAIN_SCREEN_COMPOSITION_RUNTIME_VERSION
  ) {
    return false;
  }

  if (
    typeof integration.integration
      .realityConnected !== "boolean"
  ) {
    return false;
  }

  if (
    typeof integration.integration
      .presenceConnected !== "boolean"
  ) {
    return false;
  }

  if (
    typeof integration.integration
      .intelligenceConnected !== "boolean"
  ) {
    return false;
  }

  return validateIntegrationDependencyRules(
    integration,
  );
}

/* -------------------------------------------------------------------------- */
/* Dependency rules                                                           */
/* -------------------------------------------------------------------------- */

function validateIntegrationDependencyRules(
  integration:
    MainScreenRuntimeIntegrationContract,
): boolean {
  const runtime =
    integration.runtime;

  /**
   * Reality is the foundational visual layer.
   */
  if (
    runtime.composition.layers.length <
    1
  ) {
    return false;
  }

  const reality =
    runtime.getLayer(
      MainScreenLayer.REALITY,
    );

  const presence =
    runtime.getLayer(
      MainScreenLayer.PRESENCE,
    );

  const intelligence =
    runtime.getLayer(
      MainScreenLayer.INTELLIGENCE,
    );

  const command =
    runtime.getLayer(
      MainScreenLayer.COMMAND,
    );

  if (
    !reality ||
    !presence ||
    !intelligence ||
    !command
  ) {
    return false;
  }

  /**
   * Preserve canonical semantic ordering.
   */
  if (
    !(
      presence.zIndex >
      reality.zIndex
    )
  ) {
    return false;
  }

  if (
    !(
      command.zIndex <
      intelligence.zIndex
    )
  ) {
    return false;
  }

  /**
   * Intelligence connection is allowed only
   * as an integration capability. It does not
   * become the world itself.
   */
  return true;
}

/* -------------------------------------------------------------------------- */
/* Convenience helpers                                                        */
/* -------------------------------------------------------------------------- */

export function connectMainScreenReality(
  integration:
    MainScreenRuntimeIntegrationContract,
):
  MainScreenRuntimeIntegrationContract {
  return integration.connectReality();
}

export function connectMainScreenPresence(
  integration:
    MainScreenRuntimeIntegrationContract,
):
  MainScreenRuntimeIntegrationContract {
  return integration.connectPresence();
}

export function connectMainScreenIntelligence(
  integration:
    MainScreenRuntimeIntegrationContract,
):
  MainScreenRuntimeIntegrationContract {
  return integration.connectIntelligence();
}

export function activateIntegratedMainScreenSurface(
  integration:
    MainScreenRuntimeIntegrationContract,
  surface: MainScreenSurface,
):
  MainScreenRuntimeIntegrationContract {
  return integration.activateSurface(
    surface,
  );
}

export function setIntegratedMainScreenVisualState(
  integration:
    MainScreenRuntimeIntegrationContract,
  visualState:
    MainScreenVisualState,
):
  MainScreenRuntimeIntegrationContract {
  return integration.setVisualState(
    visualState,
  );
}

export function setIntegratedMainScreenResponsiveMode(
  integration:
    MainScreenRuntimeIntegrationContract,
  responsiveMode:
    MainScreenResponsiveMode,
):
  MainScreenRuntimeIntegrationContract {
  return integration.setResponsiveMode(
    responsiveMode,
  );
}

/* -------------------------------------------------------------------------- */
/* Canonical singleton                                                        */
/* -------------------------------------------------------------------------- */

export const MAIN_SCREEN_RUNTIME_INTEGRATION =
  createMainScreenRuntimeIntegration();