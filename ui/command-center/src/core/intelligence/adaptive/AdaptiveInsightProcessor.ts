// src/core/intelligence/adaptive/AdaptiveInsightProcessor.ts


import type {

    LearningSignal

} from "../learning/LearningSignal";







export interface AdaptiveResponse {


    id:string;


    action:
        | "observe"
        | "optimize"
        | "repair"
        | "learn";


    priority:number;


    reason:string;


    timestamp:number;


    signal:LearningSignal;


}








export class AdaptiveInsightProcessor {



    process(

        signal:LearningSignal

    ):AdaptiveResponse {



        let action:
        AdaptiveResponse["action"] =
            "observe";



        if(
            signal.signal === "error"
        ){

            action =
                "repair";

        }


        else if(

            signal.signal === "optimization"

        ){

            action =
                "optimize";

        }


        else if(

            signal.signal === "adaptation"

        ){

            action =
                "learn";

        }







        return {


            id:
                crypto.randomUUID(),



            action,



            priority:
                signal.weight,



            reason:
                signal.message,



            timestamp:
                Date.now(),



            signal


        };


    }


}