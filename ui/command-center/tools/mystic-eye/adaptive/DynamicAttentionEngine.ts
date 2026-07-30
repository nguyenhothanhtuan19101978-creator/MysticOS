/**
 * Mystic Eye Dynamic Attention Engine
 *
 * MXA-EYE-013.A.2
 */


import {
 DynamicAttentionAdaptation
}
from "./DynamicAttentionAdaptation";



export class DynamicAttentionEngine {



    adapt(
        priority:any
    ){


        const attention:any =
        {};



        Object.keys(priority)
        .forEach(
            domain =>
            {


                attention[domain] =

                priority[domain] === "HIGH"

                ?

                {
                    interval:1000
                }

                :

                {
                    interval:5000
                };


            }

        );



        const result:
        DynamicAttentionAdaptation = {


            source:
                "MYSTIC_EYE",


            type:
                "DYNAMIC_ATTENTION_ADAPTATION",



            attention,



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
