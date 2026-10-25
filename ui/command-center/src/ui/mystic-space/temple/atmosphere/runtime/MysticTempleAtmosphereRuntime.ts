import type { MysticTempleAtmosphereState } from "../contracts/MysticTempleAtmosphereState";

export class MysticTempleAtmosphereRuntime {
  resonate(
    presence: number,

    light: number,

    environment: number,
  ): MysticTempleAtmosphereState {
    const resonance = (presence + light + environment) / 3;

    let state = "SILENT";

    if (resonance >= 0.8) {
      state = "LIVING_ATMOSPHERE";
    } else if (resonance >= 0.5) {
      state = "AWAKENING_ATMOSPHERE";
    }

    return {
      atmosphereId: "mystic-temple-living-atmosphere",

      templeSource: "mystic-temple-visual-shell",

      ambientIntensity: light,

      presenceResonance: resonance,

      atmosphereState: state,
    };
  }
}
