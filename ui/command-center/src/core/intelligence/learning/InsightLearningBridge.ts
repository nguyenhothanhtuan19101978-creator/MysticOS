// src/core/intelligence/learning/InsightLearningBridge.ts


import type {

    InsightRecord

} from "../memory/InsightRecord";



import type {

    LearningSignal

} from "./LearningSignal";







export class InsightLearningBridge {



    convert(

        insight:InsightRecord

    ):LearningSignal {



        let signal:
            LearningSignal["signal"] =
            "pattern";



        if(
            insight.severity === "critical"
        ){

            signal = "error";

        }


        else if(

            insight.category ===
            "runtime-health"

        ){

            signal = "optimization";

        }






        return {


            id:
                crypto.randomUUID(),



            source:
                insight.source,



            category:
                insight.category,



            signal,



            weight:
                this.calculateWeight(
                    insight
                ),



            message:
                insight.message,



            timestamp:
                Date.now(),



            metadata:
                insight.metadata


        };


    }








    private calculateWeight(

        insight:InsightRecord

    ):number {



        switch(
            insight.severity
        ){

            case "critical":

                return 1;


            case "warning":

                return 0.7;


            default:

                return 0.3;

        }


    }


}