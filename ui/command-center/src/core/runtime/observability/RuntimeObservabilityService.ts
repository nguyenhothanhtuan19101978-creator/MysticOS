import type { RuntimeObservabilityEvent } from "./RuntimeObservabilityEvent";
import { RuntimeObservabilityStore } from "./RuntimeObservabilityStore";

/**
 * Unified entry point for runtime observability.
 */
export class RuntimeObservabilityService {

    private readonly store: RuntimeObservabilityStore;

    constructor(
        store?: RuntimeObservabilityStore
    ) {
        this.store = store ?? new RuntimeObservabilityStore();
    }

    record(
        event: RuntimeObservabilityEvent
    ): void {
        this.store.add(event);
    }

    recordMany(
        events: RuntimeObservabilityEvent[]
    ): void {
        this.store.addMany(events);
    }

    getEvents(): readonly RuntimeObservabilityEvent[] {
        return this.store.getAll();
    }

    getEventsByType(
        type: RuntimeObservabilityEvent["type"]
    ): RuntimeObservabilityEvent[] {
        return this.store.getByType(type);
    }

    getTrace(
        traceId: string
    ): RuntimeObservabilityEvent[] {
        return this.store.getByTraceId(traceId);
    }

    clear(): void {
        this.store.clear();
    }

}