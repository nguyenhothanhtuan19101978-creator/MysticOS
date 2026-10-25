import type { FounderIntentRequest } from "./FounderIntentContract";

import { templeInteractionIntelligenceGateway } from "../../../temple/interaction/gateway/TempleInteractionIntelligenceGateway";

class FounderIntentInteractionLayer {
  execute(request: FounderIntentRequest) {
    const command =
      request.command === "OPEN_FOUNDER"
        ? "OPEN"
        : request.command === "FOCUS_FOUNDER"
          ? "FOCUS"
          : "SELECT";

    return templeInteractionIntelligenceGateway.execute({
      surfaceId: request.founderId,

      command,
    });
  }
}

export const founderIntentInteractionLayer =
  new FounderIntentInteractionLayer();
