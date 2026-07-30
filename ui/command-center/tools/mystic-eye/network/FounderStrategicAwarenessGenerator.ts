/**
 * Mystic Eye Founder Strategic Awareness Generator
 *
 * MXA-EYE-012.A.4
 */


import {
 FounderStrategicAwareness
}
from "./FounderStrategicAwareness";



export class FounderStrategicAwarenessGenerator {



    generate(
        mesh:any
    ){



        const result:
        FounderStrategicAwareness = {


            source:
                "MYSTIC_EYE",


            target:
                "FOUNDER",


            type:
                "STRATEGIC_AWARENESS",



            awareness:
                {


                    domains:
                    [
                        "SYSTEM_HEALTH",
                        "RISK",
                        "MEMORY"
                    ],


                    networkState:
                        mesh.mesh?.state
                        ??
                        "UNKNOWN",


                    awarenessLevel:
                        mesh.mesh?.connections > 0
                        ?
                        "HIGH"
                        :
                        "NORMAL"



                },



            authority:
                "FOUNDER_REVIEW"



        };



        return result;


    }



}
