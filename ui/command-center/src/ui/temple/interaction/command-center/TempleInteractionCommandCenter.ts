import type {
  TempleInteractionCommandRequest,
  TempleInteractionCommandResult,
} from "./TempleInteractionCommandCenterContract";

import { templeInteractionIntelligenceGateway } from "../gateway/TempleInteractionIntelligenceGateway";

class TempleInteractionCommandCenter {
  execute(
    request: TempleInteractionCommandRequest,
  ): TempleInteractionCommandResult {
    const result = templeInteractionIntelligenceGateway.execute({
      surfaceId: request.surfaceId,

      command: request.command,
    });

    return {
      surfaceId: result.surfaceId,

      state: result.state,

      accepted: result.memoryStored,
    };
  }
}

export const templeInteractionCommandCenter =
  new TempleInteractionCommandCenter();
