import type { MysticTemplePresenceFeedbackState } from "../contracts/MysticTemplePresenceFeedbackState";

export class MysticTemplePresenceFeedbackRuntime {
  evaluate(
    presence: number,

    memory: number,

    environment: number,
  ): MysticTemplePresenceFeedbackState {
    const response = (presence + memory + environment) / 3;

    let state = "PASSIVE";

    if (response >= 0.85) {
      state = "AUTONOMOUS_PRESENCE_FEEDBACK";
    } else if (response >= 0.5) {
      state = "ACTIVE_PRESENCE_FEEDBACK";
    }

    return {
      feedbackId: "mystic-temple-autonomous-presence-feedback",

      templeSource: "mystic-temple-living-world-interaction",

      observationLevel: presence,

      responseLevel: response,

      feedbackState: state,
    };
  }
}
