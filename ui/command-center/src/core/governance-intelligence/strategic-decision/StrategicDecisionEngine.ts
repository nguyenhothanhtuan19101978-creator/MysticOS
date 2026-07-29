import type {

    DecisionOption

}

from "./DecisionOption";


import type {

    DecisionScore

}

from "./DecisionScore";





export class StrategicDecisionEngine {



    evaluate(

        option:DecisionOption

    ):

    DecisionScore {



        const valueScore =

            option.impact

            -

            option.effort

            -

            option.risk;



        return {


            decisionId:

                option.id,


            valueScore,


            recommendation:

                valueScore > 0

                ?

                "Recommended"

                :

                "Needs review",


            timestamp:

                Date.now()



        };


    }



}





export const strategicDecisionEngine =

    new StrategicDecisionEngine();

