/**
 * Mystic Eye Attention Focus Manager
 *
 * MXA-EYE-007.A.2
 */


import {
 AttentionFocus
}
from "./AttentionFocus";



export class AttentionFocusManager {



    focus(
        prioritySignal:any
    ){



        let area =
        "GENERAL";


        let interval =
        5000;



        if(
            prioritySignal.signal?.anomaly
        ){

            area =
            "SYSTEM_HEALTH";


            interval =
            1000;


        }

        else if(
            prioritySignal.priority === "MEDIUM"
        ){

            area =
            "RUNTIME";


            interval =
            3000;


        }



        const result:
        AttentionFocus = {


            source:
                "MYSTIC_EYE",


            type:
                "ATTENTION_FOCUS",



            focus:
                {


                    area,


                    priority:
                        prioritySignal.priority,


                    interval



                },



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
