import {
    MCKAutonomousLoopController
} from "../MCKAutonomousLoopController";



export class MCKAutonomousLoopControllerTest {



    run(){


        const controller =
            new MCKAutonomousLoopController();



        const decision =
            controller.evaluate({

                sessionId:
                    "AUTO-SESSION-001",


                mckId:
                    "MCK-AUTO-016.4",


                currentStep:
                    "LOOP_CONTROLLER",


                checkpointCompleted:
                    true,


                executionHealthy:
                    true,


                timestamp:
                    Date.now()

            });



        return {


            success:

                decision.action ===
                "CONTINUE",


            nextStep:

                decision.nextStep

        };

    }

}