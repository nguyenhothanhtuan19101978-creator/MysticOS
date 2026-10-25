import type {
  TempleInteractionEvent,
  TempleInteractionEventType,
} from "./TempleInteractionEventStreamContract";

type Listener = (event: TempleInteractionEvent) => void;

class TempleInteractionEventStream {
  private listeners: Listener[] = [];

  emit(
    surfaceId: string,

    type: TempleInteractionEventType,

    payload?: unknown,
  ) {
    const event: TempleInteractionEvent = {
      surfaceId,

      type,

      payload,

      timestamp: Date.now(),
    };

    this.listeners.forEach((listener) => listener(event));

    return event;
  }

  subscribe(listener: Listener) {
    this.listeners.push(listener);

    return () => {
      this.listeners = this.listeners.filter((item) => item !== listener);
    };
  }

  clear() {
    this.listeners = [];
  }
}

export const templeInteractionEventStream = new TempleInteractionEventStream();
