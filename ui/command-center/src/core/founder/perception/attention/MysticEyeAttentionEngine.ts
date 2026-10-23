import type {
    MysticEyeSignal
}
from "../MysticEyeObservationGateway";


import type {
    MysticEyeAttentionScore,
    MysticEyeAttentionPriority
}
from "./MysticEyeAttentionScore";



export class MysticEyeAttentionEngine {



    evaluate(
        signal:MysticEyeSignal
    ):MysticEyeAttentionScore {


        const priority =
            this.resolvePriority(
                signal.type
            );



        return {


            source:
                "MYSTIC_EYE",


            type:
                "ATTENTION_SCORE",


            signalType:
                signal.type,


            priority,


            reason:
                this.resolveReason(
                    priority
                ),


            authority:
                "PERCEPTION_ONLY"


        };


    }





    private resolvePriority(
        type:string
    ):MysticEyeAttentionPriority {


        if(
            type === "SECURITY"
        ){

            return "CRITICAL";

        }



        if(
            type === "INTELLIGENCE"
        ){

            return "HIGH";

        }



        if(
            type === "RUNTIME"
        ){

            return "NORMAL";

        }



        return "LOW";

    }






    private resolveReason(
        priority:MysticEyeAttentionPriority
    ):string {


        switch(priority){


            case "CRITICAL":

                return "Security signal requires immediate attention";


            case "HIGH":

                return "Intelligence signal requires elevated attention";


            case "NORMAL":

                return "Runtime signal requires normal attention";


            default:

                return "System signal stored with low attention";

        }


    }


}
