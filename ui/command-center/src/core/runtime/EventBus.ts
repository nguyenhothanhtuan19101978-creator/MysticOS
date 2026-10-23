export type EventHandler<T = unknown> =
  (payload: T) => void | Promise<void>;

export class EventBus {

  private listeners =
    new Map<string, EventHandler[]>();


  on<T>(
    event: string,
    handler: EventHandler<T>
  ) {

    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }

    this.listeners
      .get(event)!
      .push(handler);
  }


  async emit<T>(
    event: string,
    payload: T
  ) {

    const handlers =
      this.listeners.get(event) || [];


    for (const handler of handlers) {
      await handler(payload);
    }
  }


  off(
    event: string,
    handler: EventHandler
  ) {

    const handlers =
      this.listeners.get(event);

    if (!handlers) return;


    this.listeners.set(
      event,
      handlers.filter(
        h => h !== handler
      )
    );
  }


  clear() {

    this.listeners.clear();

  }
}
