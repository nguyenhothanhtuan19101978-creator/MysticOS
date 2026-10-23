import type {

    CommandIntent

}

from "../gateway/CommandIntent";


import type {

    IntentRoute

}

from "./IntentRoute";





export class IntentRouter {



    route(

        intent:CommandIntent

    ):

    IntentRoute {



        return {


            id:

                crypto.randomUUID(),



            intentId:

                intent.id,



            destination:

                intent.category === "automation"

                ?

                "automation-orchestrator"

                :

                "general-intelligence",



            confidence:

                intent.confidence,



            timestamp:

                Date.now()



        };



    }



}





export const intentRouter =

    new IntentRouter();

