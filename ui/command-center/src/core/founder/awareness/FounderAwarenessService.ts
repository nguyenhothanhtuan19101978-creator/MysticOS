import type { FounderObservationEvent }
from "./FounderObservationEvent";

import type { FounderInsight }
from "./FounderInsight";

import type { FounderAwarenessState }
from "./FounderAwarenessIntegration";

import { FounderAwarenessBuffer }
from "./FounderAwarenessBuffer";

import { FounderAwarenessBridge }
from "./FounderAwarenessBridge";

import { FounderAwarenessIntegration }
from "./FounderAwarenessIntegration";


export class FounderAwarenessService {


    private buffer:
        FounderAwarenessBuffer;


    private integration:
        FounderAwarenessIntegration;


    constructor() {

        this.buffer =
            new FounderAwarenessBuffer();

        this.integration =
            new FounderAwarenessIntegration();
    }


    observe(
        event: FounderObservationEvent
    ): FounderInsight {


        this.buffer.add(
            event
        );


        const insight =
            FounderAwarenessBridge.process(
                event
            );


        this.integration.update(
            insight
        );


        return insight;
    }


    getState():
        FounderAwarenessState {

        return this.integration.getState();
    }
}
