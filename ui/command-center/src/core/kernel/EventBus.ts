type EventListener = (payload?: unknown) => void;

export class EventBus {
  private listeners: Map<string, EventListener[]> = new Map();

  on(
    event: string,
    listener: EventListener
  ): void {
    const handlers = this.listeners.get(event) ?? [];

    handlers.push(listener);

    this.listeners.set(event, handlers);
  }


  off(
    event: string,
    listener: EventListener
  ): void {
    const handlers = this.listeners.get(event);

    if (!handlers) return;

    this.listeners.set(
      event,
      handlers.filter(
        (item) => item !== listener
      )
    );
  }


  emit(
    event: string,
    payload?: unknown
  ): void {
    const handlers = this.listeners.get(event);

    if (!handlers) return;

    handlers.forEach(
      (handler) => handler(payload)
    );
  }
}