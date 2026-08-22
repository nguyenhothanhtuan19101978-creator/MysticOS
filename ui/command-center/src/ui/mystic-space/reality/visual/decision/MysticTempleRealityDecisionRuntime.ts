import {

    MysticTempleRealityDecisionEngine

} from "./MysticTempleRealityDecisionEngine";


import type {

    MysticTempleRealityDecisionInput

} from "./MysticTempleRealityDecisionContract";


import {

    MysticTempleRealityExecutionRuntime

} from "../execution/MysticTempleRealityExecutionRuntime";



export class MysticTempleRealityDecisionRuntime {



    private engine =
        new MysticTempleRealityDecisionEngine();



    private execution =
        new MysticTempleRealityExecutionRuntime();



    evaluate(

        input:
        MysticTempleRealityDecisionInput

    ){


        const decision =
            this.engine.decide(input);



        const execution =
            this.execution.evaluate({

                realityId:
                decision.realityId,


                action:
                decision.action,


                priority:
                decision.priority,


                confidence:
                decision.confidence,


                requiresFounderApproval:
                decision.requiresFounderApproval

            });



        return {

            decision,

            execution

        };

    }


}