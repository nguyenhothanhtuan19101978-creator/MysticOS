import type {

    MCKAgentRuntimeContext,

    MCKAgentRuntimeResult

} from "./MCKAgentRuntimeContract";


import {

    MCKPlannerEngine

} from "../planner/MCKPlannerEngine";


import {

    MCKAutonomousLoopController

} from "../loop/MCKAutonomousLoopController";



export class MCKAgentRuntimeCoordinator {


    private readonly planner:
        MCKPlannerEngine;



    private readonly loop:
        MCKAutonomousLoopController;



    constructor(){


        this.planner =
            new MCKPlannerEngine();


        this.loop =
            new MCKAutonomousLoopController();

    }



    run(

        context:
            MCKAgentRuntimeContext

    ):
        MCKAgentRuntimeResult {



        const plan =
            this.planner.plan({

                mckId:
                    context.mckId,


                currentStep:
                    context.currentStep,


                completedSteps:
                    [],


                governanceApproved:
                    true,


                executionHealthy:
                    true,


                timestamp:
                    Date.now()

            });



        const loop =
            this.loop.evaluate({

                sessionId:
                    context.sessionId,


                mckId:
                    context.mckId,


                currentStep:
                    plan.nextStep,


                checkpointCompleted:
                    true,


                executionHealthy:
                    true,


                timestamp:
                    Date.now()

            });



        return {


            success:
                true,


            status:
                "EXECUTING",


            nextStep:
                loop.nextStep,


            timestamp:
                Date.now()

        };

    }

}