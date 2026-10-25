import type { MysticTempleWorldInteractionState } from "../contracts/MysticTempleWorldInteractionState";

export class MysticTempleWorldInteractionRuntime {
  respond(
    worldActivity: number,

    presence: number,

    intelligence: number,
  ): MysticTempleWorldInteractionState {
    const response = (worldActivity + presence + intelligence) / 3;

    let state = "IDLE";

    if (response >= 0.8) {
      state = "WORLD_CONNECTED";
    } else if (response >= 0.5) {
      state = "WORLD_LISTENING";
    }

    return {
      interactionId: "mystic-temple-world-interaction",

      worldSource: "mystic-space-reality-world",

      worldActivity,

      templeResponse: response,

      interactionState: state,
    };
  }
}
