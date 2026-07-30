import type {
    TemporalObservation
}
from "../temporal/TemporalTimelineBuffer";



export interface TemporalEvidenceMemoryRecord {


    source:
        "MYSTIC_EYE";



    type:
        "TEMPORAL_EVIDENCE_MEMORY";



    observationCount:
        number;



    trend:
        "STABLE"
        |
        "EVOLVING"
        |
        "UNKNOWN";



    timeline:
        TemporalObservation[];



    timestamp:
        string;



    authority:
        "PERCEPTION_ONLY";


}
