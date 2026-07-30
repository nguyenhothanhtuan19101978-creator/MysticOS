/**
 * Mystic Eye Context Understanding Engine
 *
 * MXA-EYE-011.A.1
 */


import {
 ContextUnderstanding
}
from "./ContextUnderstanding";



export class ContextUnderstandingEngine {



    understand(
        observation:any
    ){


        let state =
        "STABLE";


        let importance =
        "NORMAL";



        if(
            observation.health
            &&
            observation.health < 80
        ){

            state =
            "DEGRADING";


            importance =
            "HIGH";

        }



        const result:
        ContextUnderstanding = {


            source:
                "MYSTIC_EYE",


            type:
                "CONTEXT_UNDERSTANDING",



            context:
                {


                    domain:
                        observation.area
                        ??
                        "UNKNOWN",


                    state,


                    importance



                },



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
