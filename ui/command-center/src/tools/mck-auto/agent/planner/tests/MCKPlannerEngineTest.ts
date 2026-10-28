import {
    MCKPlannerEngine
} from "../MCKPlannerEngine";


export class MCKPlannerEngineTest {


    run(){


        const planner =
            new MCKPlannerEngine();



        const result =
            planner.plan({

                mckId:
                    "MCK-AUTO-016.5",


                currentStep:
                    "PLANNER_ENGINE",


                completedSteps:
                    [],


                governanceApproved:
                    true,


                executionHealthy:
                    true,


                timestamp:
                    Date.now()

            });



        return {


            success:

                result.decision ===
                "EXECUTE_NEXT_STEP",


            nextStep:
                result.nextStep

        };

    }

}