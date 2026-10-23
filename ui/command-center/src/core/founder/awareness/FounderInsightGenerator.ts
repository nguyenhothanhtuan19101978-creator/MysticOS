import type { FounderObservationEvent }
from "./FounderObservationEvent";

import type { FounderInsight }
from "./FounderInsight";


export class FounderInsightGenerator {


    static generate(
        event: FounderObservationEvent
    ): FounderInsight {


        return {

            id:
                crypto.randomUUID(),

            level:
                "INFO",

            source:
                event.source,

            summary:
                event.message,

            timestamp:
                Date.now()
        };
    }
}
