import type { FounderObservationEvent }
from "./FounderObservationEvent";

import type { FounderInsight }
from "./FounderInsight";

import { FounderInsightGenerator }
from "./FounderInsightGenerator";


export class FounderAwarenessBridge {


    static process(
        event: FounderObservationEvent
    ): FounderInsight {


        return FounderInsightGenerator.generate(
            event
        );
    }
}
