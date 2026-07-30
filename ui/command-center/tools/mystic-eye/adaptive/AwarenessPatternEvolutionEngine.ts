/**
 * Mystic Eye Awareness Pattern Evolution Engine
 *
 * MXA-EYE-013.A.3
 */


import {
 AwarenessPatternEvolution
}
from "./AwarenessPatternEvolution";



export class AwarenessPatternEvolutionEngine {



    analyze(
        history:any[]
    ){


        const first =
        history[0];


        const last =
        history[
            history.length - 1
        ];



        const evolution =
        history.map(
            item =>
            item.status
        );



        const trend =

        evolution.length > 1

        ?

        "ESCALATING"

        :

        "STABLE";



        const result:
        AwarenessPatternEvolution = {


            source:
                "MYSTIC_EYE",


            type:
                "AWARENESS_PATTERN_EVOLUTION",



            pattern:
            {

                domain:
                    first.domain,


                evolution,


                trend


            },



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
