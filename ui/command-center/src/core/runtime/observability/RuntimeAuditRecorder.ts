import type {
    RuntimeObservabilityEvent
} from "./RuntimeObservabilityEvent";

import type {
    RuntimeObservabilityProvider
} from "./RuntimeObservabilityProvider";

/**
 * Runtime Audit Recorder
 *
 * Records audit-related runtime events.
 */
export class RuntimeAuditRecorder {

    private readonly provider: RuntimeObservabilityProvider;

    constructor(
        provider: RuntimeObservabilityProvider
    ) {
        this.provider = provider;
    }

    record(
        event: RuntimeObservabilityEvent
    ): void {

        if (event.type !== "audit") {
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