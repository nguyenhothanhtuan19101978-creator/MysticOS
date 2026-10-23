import type {

    ImprovementSuggestion

}

from "../evolution/improvement/ImprovementSuggestion";


import type {

    AdaptiveDecision

}

from "./AdaptiveDecision";





export class AdaptiveEngine {



    decide(

        suggestion:ImprovementSuggestion

    ):

    AdaptiveDecision {



        return {


            id:

                crypto.randomUUID(),



            source:

                suggestion.id,



            action:

                suggestion.recommendation,



            confidence:

                suggestion.priority <= 2

                ?

                0.9

                :

                0.6,



            timestamp:

                Date.now()



        };


    }



}





export const adaptiveEngine =

    new AdaptiveEngine();

