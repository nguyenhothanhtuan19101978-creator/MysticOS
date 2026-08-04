import type {
    RuntimeObservabilityEvent
} from "./RuntimeObservabilityEvent";

import type {
    RuntimeObservabilityProvider
} from "./RuntimeObservabilityProvider";

/**
 * Runtime Trace Collector
 *
 * Responsible for recording
 * runtime execution traces.
 */
export class RuntimeTraceCollector {

    private readonly provider: RuntimeObservabilityProvider;

    constructor(
        provider: RuntimeObservabilityProvider
    ) {
        this.provider = provider;
    }

    record(
        event: RuntimeObservabilityEvent
    ): void {

        if (event.type !== "trace") {
            return;
        }

        this.provider.record(event);

    }

    recordMany(
        events: RuntimeObservabilityEvent[]
    ): void {

        for (const event of events) {
            this.record(event);
        }

    }

}