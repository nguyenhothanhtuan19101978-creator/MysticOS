/**
 * Founder Perception Interface
 *
 * MXA-EYE-006.A.4
 */


import {
 FounderPerception
}
from "./FounderPerception";



export class FounderPerceptionInterface {



    generate(
        awareness:any
    ){


        const result:
        FounderPerception = {


            source:
                "MYSTIC_EYE",


            target:
                "FOUNDER",


            type:
                "PERCEPTION_SUMMARY",



            summary:
                {


                    health:
                        awareness.health ?? 0,


                    trend:
                        awareness.trend ?? "UNKNOWN",


                    attention:
                        awareness.focus ?? "SYSTEM_HEALTH",


                    confidence:
                        awareness.confidence ?? 0



                },



            authority:
                "FOUNDER_REVIEW"



        };



        return result;


    }


}
