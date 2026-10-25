import type { TempleHumanDecision } from "./TempleHumanDecisionConfirmationContract";

class TempleInteractionHumanDecisionConfirmationLayer {
  private requests: Map<string, TempleHumanDecision> = new Map();

  create(
    requestId: string,

    surfaceId: string,

    suggestion: string,
  ) {
    const request: TempleHumanDecision = {
      requestId,

      surfaceId,

      suggestion,

      state: "PENDING",

      timestamp: Date.now(),
    };

    this.requests.set(
      requestId,

      request,
    );

    return request;
  }

  confirm(requestId: string) {
    const request = this.requests.get(requestId);

    if (!request) {
      return undefined;
    }

    const result = {
      ...request,

      state: "CONFIRMED" as const,

      timestamp: Date.now(),
    };

    this.requests.set(
      requestId,

      result,
    );

    return result;
  }

  reject(requestId: string) {
    const request = this.requests.get(requestId);

    if (!request) {
      return undefined;
    }

    const result = {
      ...request,

      state: "REJECTED" as const,

      timestamp: Date.now(),
    };

    this.requests.set(
      requestId,

      result,
    );

    return result;
  }
}

export const templeInteractionHumanDecisionConfirmationLayer =
  new TempleInteractionHumanDecisionConfirmationLayer();
