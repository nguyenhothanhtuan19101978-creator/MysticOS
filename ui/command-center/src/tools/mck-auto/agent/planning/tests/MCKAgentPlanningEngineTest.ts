import {

    MCKAgentRecommendationPlanningEngine

} from "../MCKAgentRecommendationPlanningEngine";



export class MCKAgentPlanningEngineTest {



    run(){


        const engine =

            new MCKAgentRecommendationPlanningEngine();



        const plan =

            engine.createPlan({

                decisionId:

                    "DECISION-020.3",


                mckId:

                    "MCK-AUTO-020.3",


                priority:

                    "LOW",


                action:

                    "CONTINUE",


                reason:

                    "Continue runtime observation",


                confidence:

                    0.9,


                timestamp:

                    Date.now()

            });




        return {


            success:

                plan.steps.length > 0,


            confidence:

                plan.confidence

        };

    }

}