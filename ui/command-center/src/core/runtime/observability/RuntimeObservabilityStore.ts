import type { RuntimeObservabilityEvent } from "./RuntimeObservabilityEvent";

/**
 * In-memory store for runtime observability events.
 */
export class RuntimeObservabilityStore {

    private readonly events: RuntimeObservabilityEvent[] = [];

    add(event: RuntimeObservabilityEvent): void {
        this.events.push(event);
    }

    addMany(events: RuntimeObservabilityEvent[]): void {
        this.events.push(...events);
    }

    getAll(): readonly RuntimeObservabilityEvent[] {
        return this.events;
    }

    getByType(
        type: RuntimeObservabilityEvent["type"]
    ): RuntimeObservabilityEvent[] {

        return this.events.filter(
            event => event.type === type
        );

    }

    getByTraceId(
        traceId: string
    ): RuntimeObservabilityEvent[] {

        return this.events.filter(
            event => event.traceId === traceId
        );

    }

    clear(): void {
        this.events.length = 0;
    }

}