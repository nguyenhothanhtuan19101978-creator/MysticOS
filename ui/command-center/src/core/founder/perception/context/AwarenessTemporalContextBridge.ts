import type {
    TemporalEvidencePattern
}
from "../temporal/TemporalPatternService";


import type {
    FounderObservationEvent
}
from "../../awareness/FounderObservationEvent";



export class AwarenessTemporalContextBridge {


    convert(
        evidence: TemporalEvidencePattern
    ):
        FounderObservationEvent {


        return {

            id:
                crypto.randomUUID(),


            type:
                "RUNTIME",


            source:
                evidence.source,


            message:
                `Temporal awareness pattern detected: ${evidence.pattern.temporalTrend}`,


            timestamp:
                Date.now()


        };


    }


}
