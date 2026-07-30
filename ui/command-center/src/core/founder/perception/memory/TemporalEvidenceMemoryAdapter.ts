import type {
    TemporalEvidenceMemoryRecord
}
from "./TemporalEvidenceMemoryRecord";


import {
    PerceptionMemoryStore
}
from "./PerceptionMemoryStore";


import type {
    PerceptionMemoryRecord
}
from "./PerceptionMemoryRecord";





export class TemporalEvidenceMemoryAdapter {



    private store:
        PerceptionMemoryStore;



    constructor(
        store:
            PerceptionMemoryStore
    ){


        this.store =
            store;


    }







    save(
        record:
            TemporalEvidenceMemoryRecord
    ):void {



        const perceptionRecord:
            PerceptionMemoryRecord = {



            source:
                "MYSTIC_EYE",



            type:
                "PERCEPTION_MEMORY_RECORD",



            contextId:

                `TEMPORAL_${record.observationCount}`,



            state:

                this.mapTrend(
                    record.trend
                ),



            timestamp:
                record.timestamp,



            authority:
                "PERCEPTION_ONLY"



        };



        this.store.save(
            perceptionRecord
        );


    }







    private mapTrend(
        trend:
            TemporalEvidenceMemoryRecord["trend"]
    ):

    "STABLE"
    | "CHANGING"
    | "EVOLVING" {


        switch(trend){


            case "EVOLVING":

                return "EVOLVING";



            case "STABLE":

                return "STABLE";



            default:

                return "CHANGING";


        }


    }


}
