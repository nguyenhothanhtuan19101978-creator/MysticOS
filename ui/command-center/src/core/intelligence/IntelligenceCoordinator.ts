// src/core/intelligence/IntelligenceCoordinator.ts


import {

    adaptiveDecisionEngine

}

from "./AdaptiveDecisionEngine";



import {

    decisionMemoryBridge

}

from "../learning";





export class IntelligenceCoordinator {



    evaluate(

        eventType:string,

        source:string,

        actions:string[]

    ){



        const advice =

        decisionMemoryBridge.evaluate(

            actions[0]

        );





        return adaptiveDecisionEngine.evaluate(

            {


                eventType,


                source,



                previousSuccessRate:

                advice.confidence,



                timestamp:

                Date.now()


            },


            actions


        );



    }



}





export const intelligenceCoordinator =

new IntelligenceCoordinator();