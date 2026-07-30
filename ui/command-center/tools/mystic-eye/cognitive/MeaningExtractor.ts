/**
 * Mystic Eye Meaning Extractor
 *
 * MXA-EYE-011.A.2
 */


import {
 ObservationMeaning
}
from "./ObservationMeaning";



export class MeaningExtractor {



    extract(
        context:any
    ){


        let signal =
        "SYSTEM_NORMAL";


        let impact =
        "LOW";


        let attention =
        "NORMAL";



        if(
            context.state
            ===
            "DEGRADING"
        ){

            signal =
            "SYSTEM_HEALTH_DEGRADATION";


            impact =
            "PERFORMANCE_RISK";


            attention =
            "REQUIRED";


        }



        const result:
        ObservationMeaning = {


            source:
                "MYSTIC_EYE",


            type:
                "OBSERVATION_MEANING",



            meaning:
                {


                    signal,


                    impact,


                    attention



                },



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
