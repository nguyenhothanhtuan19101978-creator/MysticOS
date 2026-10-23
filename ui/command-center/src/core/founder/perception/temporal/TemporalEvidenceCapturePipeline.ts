import type {
    TemporalEvidencePattern
}
from "./TemporalPatternService";


import {
    temporalEvidenceMemoryService
}
from "../memory/startTemporalEvidenceMemory";





export class TemporalEvidenceCapturePipeline {





    capture(
        evidence:TemporalEvidencePattern
    ):void {



        temporalEvidenceMemoryService.capture({


            source:
                "MYSTIC_EYE",



            type:
                "TEMPORAL_EVIDENCE_MEMORY",



            observationCount:
                evidence.pattern.observedCount,



            trend:
                evidence.pattern.temporalTrend === "EVOLVING"
                    ? "EVOLVING"
                    : evidence.pattern.temporalTrend === "STABLE"
                        ? "STABLE"
                        : "UNKNOWN",



            timeline:
                evidence.timeline,



            timestamp:
                new Date().toISOString(),



            authority:
                "PERCEPTION_ONLY"


        });


    }


}
