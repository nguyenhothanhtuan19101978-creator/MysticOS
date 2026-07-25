// src/core/intelligence/AdaptiveDecisionEngine.ts


import type {

    DecisionContext

}

from "./DecisionContext";



import type {

    DecisionScore

}

from "./DecisionScore";





export class AdaptiveDecisionEngine {



    evaluate(

        context:DecisionContext,

        actions:string[]

    ):DecisionScore {



        let bestAction =

        actions[0];



        let bestScore = 0;





        actions.forEach(

            action => {



                const score =

                context.previousSuccessRate;



                if(score > bestScore){


                    bestScore = score;


                    bestAction = action;


                }


            }

        );





        return {


            action:

            bestAction,



            score:

            bestScore,



            confidence:

            bestScore


        };


    }



}





export const adaptiveDecisionEngine =

new AdaptiveDecisionEngine();