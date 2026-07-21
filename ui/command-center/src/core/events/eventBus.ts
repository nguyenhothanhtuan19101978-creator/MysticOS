import type { MysticEvent } from "./eventTypes";

type Listener<T = unknown> = (event: MysticEvent<T>) => void;

class EventBus {
  private listeners = new Map<string, Set<Listener>>();

  subscribe(type: string, listener: Listener) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }

    this.listeners.get(type)!.add(listener);

    return () => {
      this.listeners.get(type)?.delete(listener);
    };
  }

  publish<T>(type: string, payload?: T) {
    const event: MysticEvent<T> = {
      type,
      payload,
      timestamp: Date.now(),
    };

    this.listeners.get(type)?.forEach((listener) => {
      listener(event);
    });
  }

  clear() {
    this.listeners.clear();
  }
}

export const eventBus = new EventBus();