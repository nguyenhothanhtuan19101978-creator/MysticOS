import { CurrentRealityPortal } from "./RealityPortalState";

export function RealityGateEngine() {
  return {
    activate() {
      return {
        source: CurrentRealityPortal.sourceReality,

        target: CurrentRealityPortal.targetReality,

        energy: CurrentRealityPortal.portalEnergy,
      };
    },

    transition() {
      return {
        level: CurrentRealityPortal.transitionLevel,

        status: "Reality transition ready",
      };
    },
  };
}
