
export type EventHandler =
    (...args: unknown[]) => void;

export class EventBus {
    private events: Record<string, EventHandler[]> = {};

    on(
        event: string,
        handler: EventHandler
    ): void {
        if (!this.events[event]) {
            this.events[event] = [];
        }

        this.events[event].push(handler);
    }

    off(
        event: string,
        handler: EventHandler
    ): void {
        const handlers = this.events[event];

        if (!handlers) {
            return;
        }

        this.events[event] = handlers.filter(
            registeredHandler => registeredHandler !== handler
        );

        if (this.events[event].length === 0) {
            delete this.events[event];
        }
    }

    emit(
        event: string,
        ...args: unknown[]
    ): void {
        this.events[event]?.forEach(
            handler => handler(...args)
        );
    }

    clear(): void {
        this.events = {};
    }
}

export const eventBus = new EventBus();
