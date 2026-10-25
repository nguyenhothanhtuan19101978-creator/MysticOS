import type { RealitySpatialIntelligenceCommandState } from "../contracts/RealitySpatialIntelligenceCommandState";

export class RealitySpatialIntelligenceCommandRuntime {
  integrate(
    awareness: number,

    intelligence: number,

    evidence: number,
  ): RealitySpatialIntelligenceCommandState {
    const readiness = (awareness + intelligence + evidence) / 3;

    let mode = "STANDBY";

    if (readiness >= 0.8) {
      mode = "ACTIVE_COMMAND";
    } else if (readiness >= 0.5) {
      mode = "ASSISTED_COMMAND";
    }

    return {
      commandId: "reality-spatial-command-center",

      intelligenceState: readiness >= 0.8 ? "INTELLIGENT" : "LEARNING",

      awarenessLevel: awareness,

      commandMode: mode,

      readiness: readiness,
    };
  }
}
