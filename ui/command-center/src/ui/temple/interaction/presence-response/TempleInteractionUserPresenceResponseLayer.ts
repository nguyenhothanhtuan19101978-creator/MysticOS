import type {
  TemplePresenceResponse,
  TempleUserPresenceState,
} from "./TempleUserPresenceResponseContract";

class TempleInteractionUserPresenceResponseLayer {
  evaluate(
    surfaceId: string,

    presence: TempleUserPresenceState,
  ): TemplePresenceResponse {
    let response: string;

    switch (presence) {
      case "ACTIVE":
        response = "Interaction ready";

        break;

      case "FOCUSED":
        response = "Maintain focus";

        break;

      case "RETURNING":
        response = "Restore previous context";

        break;

      case "IDLE":
        response = "Reduce visual activity";

        break;

      default:
        response = "Waiting";
    }

    return {
      surfaceId,

      presence,

      response,

      timestamp: Date.now(),
    };
  }
}

export const templeInteractionUserPresenceResponseLayer =
  new TempleInteractionUserPresenceResponseLayer();
