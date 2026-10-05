import {
    AttentionFocus
}
from "./AttentionFocus";


interface PrioritySignal {

    signal?: {

        anomaly?: boolean;

    };

    priority?: string;

}


export class AttentionFocusManager {


    focus(
        prioritySignal: PrioritySignal
    ): AttentionFocus {


        let area =
            "GENERAL";


        let interval =
            5000;


        if (
            prioritySignal.signal?.anomaly
        ) {

            area =
                "SYSTEM_HEALTH";


            interval =
                1000;


        }

        else if (
            prioritySignal.priority === "MEDIUM"
        ) {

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