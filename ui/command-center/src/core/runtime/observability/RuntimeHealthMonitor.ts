import type {
    RuntimeObservabilityEvent
} from "./RuntimeObservabilityEvent";

import type {
    RuntimeObservabilityProvider
} from "./RuntimeObservabilityProvider";

/**
 * Runtime Health Monitor
 *
 * Records health-related runtime events.
 */
export class RuntimeHealthMonitor {

    private readonly provider: RuntimeObservabilityProvider;

    constructor(
        provider: RuntimeObservabilityProvider
    ) {
        this.provider = provider;
    }

    record(
        event: RuntimeObservabilityEvent
    ): void {

        if (event.type !== "health") {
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