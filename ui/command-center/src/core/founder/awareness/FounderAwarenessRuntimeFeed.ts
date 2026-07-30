import type { FounderObservationEvent }
from "./FounderObservationEvent";

import type { FounderInsight }
from "./FounderInsight";

import { FounderAwarenessBridge }
from "./FounderAwarenessBridge";


export class FounderAwarenessRuntimeFeed {


    private listeners:
        Array<(insight: FounderInsight) => void> = [];


    subscribe(
        listener: (insight: FounderInsight) => void
    ): void {

        this.listeners.push(listener);
    }


    publish(
        event: FounderObservationEvent
    ): void {


        const insight =
            FounderAwarenessBridge.process(
                event
            );


        this.listeners.forEach(
            listener =>
                listener(insight)
        );
    }
}
