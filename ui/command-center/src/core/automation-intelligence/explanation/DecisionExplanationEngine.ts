import type {

    DecisionExplanation

}

from "./DecisionExplanation";





export class DecisionExplanationEngine {



    explain(


        decisionId:string,


        confidence:number,


        factors:string[]


    ):

    DecisionExplanation {



        return {


            decisionId,


            summary:

                confidence >= 0.7

                ?

                "Decision has sufficient confidence for execution"

                :

                "Decision requires additional review",



            factors,



            confidence,



            timestamp:

                Date.now()



        };


    }



}





export const decisionExplanationEngine =

    new DecisionExplanationEngine();

