import type {
    RuntimeObservabilityEvent
} from "./RuntimeObservabilityEvent";

/**
 * Runtime Observability Provider Contract
 *
 * All observability implementations
 * must satisfy this interface.
 */
export interface RuntimeObservabilityProvider {

    record(
        event: RuntimeObservabilityEvent
    ): void;

    recordMany(
        events: RuntimeObservabilityEvent[]
    ): void;

    getEvents(): readonly RuntimeObservabilityEvent[];

    getEventsByType(
        type: RuntimeObservabilityEvent["type"]
    ): RuntimeObservabilityEvent[];

    getTrace(
        traceId: string
    ): RuntimeObservabilityEvent[];

    clear(): void;

}