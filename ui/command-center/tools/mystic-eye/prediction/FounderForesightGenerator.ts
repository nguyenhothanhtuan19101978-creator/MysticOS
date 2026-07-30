/**
 * Mystic Eye Founder Foresight Generator
 *
 * MXA-EYE-009.A.4
 */


import {
 FounderForesightStream
}
from "./FounderForesightStream";



export class FounderForesightGenerator {



    generate(
        awareness:any
    ){



        const result:
        FounderForesightStream = {


            source:
                "MYSTIC_EYE",


            target:
                "FOUNDER",


            type:
                "FORESIGHT_STREAM",



            foresight:
                {


                    attention:
                        awareness.signal?.area
                        ??
                        "UNKNOWN",



                    futureRisk:
                        awareness.signal?.risk
                        ??
                        "LOW",



                    trend:
                        awareness.signal?.future
                        ??
                        "UNKNOWN",



                    confidence:
                        awareness.signal?.confidence
                        ??
                        0



                },



            authority:
                "FOUNDER_REVIEW"



        };



        return result;


    }



}
