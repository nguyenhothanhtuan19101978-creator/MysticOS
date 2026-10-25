import type {
  TempleExperienceRequest,
  TempleExperienceResponse,
} from "./TempleUserExperienceSurfaceContract";

import { templeInteractionIntelligenceOrchestrator } from "../orchestrator/TempleInteractionIntelligenceOrchestrator";

class TempleUserExperienceSurface {
  handle(request: TempleExperienceRequest): TempleExperienceResponse {
    const command =
      request.event === "CLICK"
        ? "OPEN"
        : request.event === "FOCUS"
          ? "FOCUS"
          : "SELECT";

    const result = templeInteractionIntelligenceOrchestrator.execute({
      surfaceId: request.surfaceId,

      command,
    });

    return {
      accepted: true,

      state: result.state,
    };
  }
}

export const templeUserExperienceSurface = new TempleUserExperienceSurface();
