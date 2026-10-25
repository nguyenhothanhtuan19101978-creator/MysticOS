import type {
  TempleRuntimeBridgeRequest,
  TempleRuntimeBridgeResponse,
} from "./TempleInteractionRuntimeBridgeContract";

class TempleInteractionRuntimeBridge {
  private connected: boolean = true;

  dispatch(request: TempleRuntimeBridgeRequest): TempleRuntimeBridgeResponse {
    if (!this.connected) {
      return {
        accepted: false,

        surfaceId: request.surfaceId,

        event: request.event,
      };
    }

    return {
      accepted: true,

      surfaceId: request.surfaceId,

      event: request.event,
    };
  }

  disconnect() {
    this.connected = false;
  }

  connect() {
    this.connected = true;
  }
}

export const templeInteractionRuntimeBridge =
  new TempleInteractionRuntimeBridge();
