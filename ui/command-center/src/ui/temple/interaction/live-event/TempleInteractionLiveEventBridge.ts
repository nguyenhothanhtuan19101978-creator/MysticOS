import type {
  TempleLiveInteractionEvent,
  TempleLiveEventType,
} from "./TempleInteractionLiveEventBridgeContract";

class TempleInteractionLiveEventBridge {
  private listeners: Array<(event: TempleLiveInteractionEvent) => void> = [];

  emit(
    surfaceId: string,

    type: TempleLiveEventType,

    payload?: unknown,
  ) {
    const event = {
      surfaceId,

      type,

      payload,

      timestamp: Date.now(),
    };

    this.listeners.forEach((listener) => listener(event));

    return event;
  }

  subscribe(listener: (event: TempleLiveInteractionEvent) => void) {
    this.listeners.push(listener);

    return () => {
      this.listeners = this.listeners.filter((item) => item !== listener);
    };
  }
}

export const templeInteractionLiveEventBridge =
  new TempleInteractionLiveEventBridge();
