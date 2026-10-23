import {
    ExecutionAuthorizationGate
} from "../ExecutionAuthorizationGate";


import {
    ExecutionPlanningEngine
} from "../ExecutionPlanningEngine";


import {
    ExecutionFeedbackCollector
} from "../ExecutionFeedbackCollector";


import type {
    ExecutionIntentContract
} from "../ExecutionIntentContract";



export class ThreeWorldsExecutionIntegrationTest {


    run() {


        const authorizationGate =
            new ExecutionAuthorizationGate();


        const planningEngine =
            new ExecutionPlanningEngine();


        const feedbackCollector =
            new ExecutionFeedbackCollector();




        const intent:
            ExecutionIntentContract =
        {

            intentId:
                "EXEC-INTENT-001",


            world:
                "MACHINE_WORLD",


            sourceDecisionId:
                "DECISION-001",


            actionType:
                "RUNTIME_DIAGNOSTIC",


            priority:
                "HIGH",


            status:
                "CREATED",


            description:
                "Analyze degraded runtime state",


            confidence:
                0.82,


            createdAt:
                Date.now()

        };




        const authorization =
            authorizationGate.authorize(

                intent

            );




        if (

            !authorization.approved

        ) {


            return {


                success:
                    false,


                stage:
                    "AUTHORIZATION_BLOCKED"

            };

        }





        const plan =
            planningEngine.createPlan(

                intent

            );




        const feedback =
            feedbackCollector.collect(

                plan,

                "SUCCESS",

                "Execution completed successfully"

            );





        return {


            success:
                true,


            authorization:
                authorization.status,


            planCreated:
                !!plan.planId,


            feedbackCreated:
                !!feedback.feedbackId,


            feedbackStatus:
                feedback.status,


            intentId:
                intent.intentId

        };


    }

}