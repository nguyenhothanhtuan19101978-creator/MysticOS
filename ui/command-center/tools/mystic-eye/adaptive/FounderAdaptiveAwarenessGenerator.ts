/**
 * Mystic Eye Founder Adaptive Awareness Generator
 *
 * MXA-EYE-010.A.4
 */


import {
 FounderAdaptiveAwareness
}
from "./FounderAdaptiveAwareness";



export class FounderAdaptiveAwarenessGenerator {



    generate(
        optimization:any,
        attention:any
    ){



        const result:
        FounderAdaptiveAwareness = {


            source:
                "MYSTIC_EYE",


            target:
                "FOUNDER",


            type:
                "ADAPTIVE_AWARENESS",



            awareness:
                {


                    focus:
                        Object.keys(
                            attention.attention
                            ??
                            {}
                        )[0]
                        ??
                        "UNKNOWN",



                    observationInterval:
                        optimization.optimization?.newInterval
                        ??
                        5000,



                    reason:
                        optimization.optimization?.reason
                        ??
                        "No optimization"



                },



            authority:
                "FOUNDER_REVIEW"



        };



        return result;


    }



}
