import type {
    GovernanceInsight
} from "../GovernanceInsight";


import {
    governanceRiskBridge
} from "../bridge";


import {
    GovernancePredictor
} from "../GovernancePredictor";




export class GovernanceDecisionLoop {



    private predictor:
        GovernancePredictor;



    constructor(){


        this.predictor =
            new GovernancePredictor();


    }





    evaluate(

        insights: GovernanceInsight[]

    ){



        const risk =

            governanceRiskBridge
                .evaluate(
                    insights
                );



        const prediction =

            this.predictor.predict(
                insights
            );



        return {


            risk,


            prediction,


            timestamp:

                Date.now()



        };


    }



}



export const governanceDecisionLoop =
    new GovernanceDecisionLoop();

