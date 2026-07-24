// src/core/governance-decision/DecisionEvaluator.ts


import type {

    DecisionContext

}

from "./DecisionContext";


import type {

    GovernanceAction

}

from "./GovernanceAction";





export class DecisionEvaluator {



evaluate(

    context:DecisionContext

):GovernanceAction {



    const priority =


        context.risk * 0.6

        +

        context.confidence * 0.4;





    return {


        id:

        crypto.randomUUID(),



        type:

        context.risk > 0.5

        ?

        "preventive"

        :

        "monitor",



        target:

        context.situation,



        priority,



        confidence:

        context.confidence,



        timestamp:

        Date.now()



    };



}



}