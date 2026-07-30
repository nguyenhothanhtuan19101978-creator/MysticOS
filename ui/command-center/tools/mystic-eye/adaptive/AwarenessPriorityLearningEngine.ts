/**
 * Mystic Eye Awareness Priority Learning Engine
 *
 * MXA-EYE-013.A.1
 */


import {
 AwarenessPriorityLearning
}
from "./AwarenessPriorityLearning";



export class AwarenessPriorityLearningEngine {



    learn(
        history:any[]
    ){


        const priority:any =
        {};



        history.forEach(
            item =>
            {


                const domain =
                item.domain;



                const frequency =
                item.frequency
                ??
                0;



                priority[domain] =

                frequency >= 3

                ?

                "HIGH"

                :

                "NORMAL";


            }

        );



        const result:
        AwarenessPriorityLearning = {


            source:
                "MYSTIC_EYE",


            type:
                "AWARENESS_PRIORITY_LEARNING",



            priority,



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
