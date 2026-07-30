/**
 * Mystic Eye Priority Engine
 *
 * MXA-EYE-007.A.1
 */


import {
 PerceptionPriority
}
from "./PerceptionPriority";



export class PerceptionPriorityEngine {


    evaluate(
        signal:any
    ){


        let priority:
        "HIGH" | "MEDIUM" | "LOW"
        =
        "LOW";



        if(
            signal.anomaly
        ){

            priority = "HIGH";

        }

        else if(
            signal.health !== undefined &&
            signal.health < 80
        ){

            priority = "HIGH";

        }

        else if(
            signal.health !== undefined
        ){

            priority = "MEDIUM";

        }



        const result:
        PerceptionPriority = {


            source:
                "MYSTIC_EYE",


            type:
                "PRIORITY_SIGNAL",


            signal,


            priority,


            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }


}
