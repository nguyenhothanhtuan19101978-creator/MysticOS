import {
    TemporalTimelineBuffer
}
from "./TemporalTimelineBuffer";


import type {
    TemporalObservation
}
from "./TemporalTimelineBuffer";




export interface TemporalEvidencePattern {


    source:
        "MYSTIC_EYE";


    type:
        "TEMPORAL_EVIDENCE_PATTERN";


    timeline:
        TemporalObservation[];


    pattern: {

        observedCount:
            number;


        temporalTrend:
            string;

    };


    authority:
        "PERCEPTION_ONLY";


}







export class TemporalPatternService {


    private buffer:
        TemporalTimelineBuffer;



    constructor(
        buffer:TemporalTimelineBuffer
    ){

        this.buffer =
            buffer;

    }





    analyze():
        TemporalEvidencePattern {


        const timeline =
            this.buffer.getTimeline();




        let trend =
            "UNKNOWN";




        if(
            timeline.length >= 3
        ){


            const first =
                timeline[0].state;


            const last =
                timeline[
                    timeline.length - 1
                ].state;



            trend =
                first !== last
                    ? "EVOLVING"
                    : "STABLE";


        }





        return {


            source:
                "MYSTIC_EYE",


            type:
                "TEMPORAL_EVIDENCE_PATTERN",


            timeline,


            pattern: {

                observedCount:
                    timeline.length,


                temporalTrend:
                    trend

            },


            authority:
                "PERCEPTION_ONLY"


        };


    }


}
