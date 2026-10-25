import type {
  TempleInteractionGatewayRequest,
  TempleInteractionGatewayResponse,
} from "./TempleInteractionGatewayContract";

import { templeUserCommandBindingLayer } from "../binding/TempleUserCommandBindingLayer";

import { templeInteractionMemoryLayer } from "../memory/TempleInteractionMemoryLayer";

import { templeAdaptiveResponseLayer } from "../adaptive/TempleAdaptiveResponseLayer";

class TempleInteractionIntelligenceGateway {
  execute(
    request: TempleInteractionGatewayRequest,
  ): TempleInteractionGatewayResponse {
    const binding = templeUserCommandBindingLayer.resolve(request.command);

    const response = templeAdaptiveResponseLayer.evaluate(
      request.surfaceId,

      request.command,
    );

    templeInteractionMemoryLayer.record({
      surfaceId: request.surfaceId,

      action:
        request.command === "OPEN"
          ? "OPEN"
          : request.command === "FOCUS"
            ? "FOCUS"
            : "SELECT",

      timestamp: Date.now(),
    });

    return {
      surfaceId: binding?.target ?? request.surfaceId,

      state: response.response,

      memoryStored: true,
    };
  }
}

export const templeInteractionIntelligenceGateway =
  new TempleInteractionIntelligenceGateway();
