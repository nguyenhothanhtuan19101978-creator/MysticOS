import type {
    RuntimeObservabilityEvent
} from "./RuntimeObservabilityEvent";

import type {
    RuntimeObservabilityProvider
} from "./RuntimeObservabilityProvider";

/**
 * Runtime Metrics Collector
 *
 * Responsible for recording
 * runtime metrics.
 */
export class RuntimeMetricsCollector {

    private readonly provider: RuntimeObservabilityProvider;

    constructor(
        provider: RuntimeObservabilityProvider
    ) {
        this.provider = provider;
    }

    record(
        event: RuntimeObservabilityEvent
    ): void {

        if (event.type !== "metric") {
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