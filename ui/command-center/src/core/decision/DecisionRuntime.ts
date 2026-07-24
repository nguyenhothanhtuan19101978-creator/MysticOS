// src/core/decision/DecisionRuntime.ts


import {

    decisionEngine

}

from "./DecisionEngine";


import {

    DecisionRegistry

}

from "./DecisionRegistry";





export class DecisionRuntime {



private registry:

DecisionRegistry;





constructor(){


    this.registry =

        new DecisionRegistry();


}





run(){



    const decisions =

        this.registry.all();





    return decisions.map(

        decision =>

        decisionEngine.evaluate({

            id:

            decision.id,


            creator:

            "runtime",


            title:

            decision.result,


            description:

            "runtime decision evaluation",


            options:

            [

                decision.result

            ],


            timestamp:

            decision.timestamp


        })

    );



}



}