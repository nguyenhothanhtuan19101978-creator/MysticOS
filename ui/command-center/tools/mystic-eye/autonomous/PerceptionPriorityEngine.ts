import {
    PerceptionPriority
}
from "./PerceptionPriority";


interface PriorityInput {

    anomaly?: boolean;

    health?: number;

}


export class PerceptionPriorityEngine {


    evaluate(
        signal: PriorityInput
    ): PerceptionPriority {


        let priority:
            "HIGH" | "MEDIUM" | "LOW"
            =
            "LOW";


        if (
            signal.anomaly
        ) {

            priority =
                "HIGH";

        }

        else if (
            signal.health !== undefined &&
            signal.health < 80
        ) {

            priority =
                "HIGH";

        }

        else if (
            signal.health !== undefined
        ) {

            priority =
                "MEDIUM";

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