// src/core/autonomy/DecisionEngine.ts



import type {

    EventAnalysis

}

from "./EventAnalyzer";





export interface Decision {


    action:string;


    confidence:number;


}





export class DecisionEngine {



    decide(

        analysis:EventAnalysis

    ):Decision {



        if(

            analysis.important

        ){


            return {


                action:

                "REVIEW_EVENT",



                confidence:

                0.8



            };


        }





        return {


            action:

            "IGNORE",



            confidence:

            0.2



        };



    }



}





export const decisionEngine =

new DecisionEngine();