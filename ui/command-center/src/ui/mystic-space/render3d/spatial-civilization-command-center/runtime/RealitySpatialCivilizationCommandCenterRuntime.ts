import type { RealitySpatialCivilizationCommandCenterState } from "../contracts/RealitySpatialCivilizationCommandCenterState";

export class RealitySpatialCivilizationCommandCenterRuntime {
  integrate(
    civilization: number,

    intelligence: number,

    evidence: number,
  ): RealitySpatialCivilizationCommandCenterState {
    const readiness = (civilization + intelligence + evidence) / 3;

    let state = "INITIALIZING";

    if (readiness >= 0.8) {
      state = "CIVILIZATION_COMMAND_ACTIVE";
    } else if (readiness >= 0.5) {
      state = "CIVILIZATION_COMMAND_READY";
    }

    return {
      commandCenterId: "reality-spatial-civilization-command-center",

      civilizationSource: "spatial-civilization-intelligence-evidence-surface",

      civilizationReadiness: readiness,

      intelligenceAuthority: intelligence,

      commandCenterState: state,
    };
  }
}
