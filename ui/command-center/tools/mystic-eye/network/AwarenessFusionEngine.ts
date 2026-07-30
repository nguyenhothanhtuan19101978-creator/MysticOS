/**
 * Mystic Eye Awareness Fusion Engine
 *
 * MXA-EYE-012.A.1
 */


import {
 AwarenessFusion
}
from "./AwarenessFusion";



export class AwarenessFusionEngine {



    fuse(
        sources:any[]
    ){


        const domains =
        sources.map(
            source =>
            source.domain
            ??
            source.type
        );



        const level =
        sources.length >= 3
        ?
        "HIGH"
        :
        "NORMAL";



        const result:
        AwarenessFusion = {


            source:
                "MYSTIC_EYE",


            type:
                "AWARENESS_FUSION",



            fusion:
                {


                    domains,


                    awarenessLevel:
                        level



                },



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
