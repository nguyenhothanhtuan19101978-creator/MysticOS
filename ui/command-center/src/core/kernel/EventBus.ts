export type EventHandler<T = unknown> =
  (payload?: T) => void;


export class EventBus {


  private listeners:
    Map<string, EventHandler[]> = new Map();



  /**
   * Register event listener
   */
  on<T = unknown>(
    event: string,
    handler: EventHandler<T>
  ): void {

    if (!this.listeners.has(event)) {

      this.listeners.set(
        event,
        []
      );

    }


    this.listeners
      .get(event)!
      .push(
        handler as EventHandler
      );

  }



  /**
   * Remove event listener
   */
  off<T = unknown>(
    event: string,
    handler: EventHandler<T>
  ): void {


    const handlers =
      this.listeners.get(event);


    if (!handlers) {

      return;

    }


    this.listeners.set(
      event,
      handlers.filter(
        item =>
          item !== handler
      )
    );

  }



  /**
   * Emit event
   *
   * Payload is optional
   */
  emit<T = undefined>(
    event: string,
    payload?: T
  ): void {


    const handlers =
      this.listeners.get(event);


    if (!handlers) {

      return;

    }


    handlers.forEach(
      handler => {

        handler(
          payload
        );

      }
    );

  }



  /**
   * Remove all listeners
   */
  clear(
    event?: string
  ): void {


    if (event) {

      this.listeners.delete(
        event
      );

      return;

    }


    this.listeners.clear();

  }



  /**
   * Debug listeners
   */
  getEvents(): string[] {

    return Array.from(
      this.listeners.keys()
    );

  }

}