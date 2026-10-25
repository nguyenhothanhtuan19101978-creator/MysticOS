import type { MysticTempleEnvironmentResponseState } from "../contracts/MysticTempleEnvironmentResponseState";

export class MysticTempleEnvironmentResponseRuntime {
  adapt(
    environment: number,

    resonance: number,

    presence: number,
  ): MysticTempleEnvironmentResponseState {
    const adaptation = (environment + resonance + presence) / 3;

    let state = "STATIC";

    if (adaptation >= 0.85) {
      state = "LIVING_ENVIRONMENT";
    } else if (adaptation >= 0.5) {
      state = "ADAPTIVE_ENVIRONMENT";
    }

    return {
      responseId: "mystic-temple-adaptive-environment-response",

      environmentSource: "mystic-space-world-environment",

      environmentIntensity: environment,

      adaptationLevel: adaptation,

      responseState: state,
    };
  }
}
