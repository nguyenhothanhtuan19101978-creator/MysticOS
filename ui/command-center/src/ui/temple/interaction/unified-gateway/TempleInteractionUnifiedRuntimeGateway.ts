import type {
  TempleInteractionGatewayRequest,
  TempleInteractionGatewayResponse,
} from "./TempleInteractionUnifiedRuntimeGatewayContract";

class TempleInteractionUnifiedRuntimeGateway {
  process(
    request: TempleInteractionGatewayRequest,
  ): TempleInteractionGatewayResponse {
    const blocked = request.surfaceId === "unknown";

    return {
      surfaceId: request.surfaceId,

      intent: request.intent,

      result: blocked ? "BLOCKED" : "APPROVED",

      timestamp: Date.now(),
    };
  }
}

export const templeInteractionUnifiedRuntimeGateway =
  new TempleInteractionUnifiedRuntimeGateway();
