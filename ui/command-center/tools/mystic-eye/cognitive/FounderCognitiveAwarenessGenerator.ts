/**
 * Mystic Eye Founder Cognitive Awareness Generator
 *
 * MXA-EYE-011.A.4
 */


import {
 FounderCognitiveAwareness
}
from "./FounderCognitiveAwareness";



export class FounderCognitiveAwarenessGenerator {



    generate(
        graph:any
    ){


        const nodes =
        graph.graph?.nodes
        ??
        [];



        const result:
        FounderCognitiveAwareness = {


            source:
                "MYSTIC_EYE",


            target:
                "FOUNDER",


            type:
                "COGNITIVE_AWARENESS",



            awareness:
                {


                    domain:
                        "SYSTEM_HEALTH",


                    meaning:
                        nodes[0]
                        ??
                        "UNKNOWN",


                    impact:
                        nodes[1]
                        ??
                        "UNKNOWN",


                    confidence:
                        0.8



                },



            authority:
                "FOUNDER_REVIEW"



        };



        return result;


    }



}
