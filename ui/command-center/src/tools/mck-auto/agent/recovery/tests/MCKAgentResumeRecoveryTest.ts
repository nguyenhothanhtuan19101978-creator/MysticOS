import {

    MCKAgentCheckpointMemoryStore

} from "../../memory/MCKAgentCheckpointMemoryStore";


import {

    MCKAgentResumeRecoveryCoordinator

} from "../MCKAgentResumeRecoveryCoordinator";



export class MCKAgentResumeRecoveryTest {



    run(){


        const memory =

            new MCKAgentCheckpointMemoryStore();




        memory.save({

            checkpointId:

                "CHECKPOINT-019.4",


            sessionId:

                "SESSION-019",


            mckId:

                "MCK-AUTO-019.4",


            currentStep:

                "RECOVERY_TEST",


            runtimeState:

                "FAILED",


            createdAt:

                Date.now()

        });




        const recovery =

            new MCKAgentResumeRecoveryCoordinator(

                memory

            );




        const result =

            recovery.recover({

                sessionId:

                    "SESSION-019",


                mckId:

                    "MCK-AUTO-019.4",


                failedState:

                    "RUNTIME_FAILURE",


                timestamp:

                    Date.now()

            });





        return {


            success:

                result.action ===

                "RESUME",


            checkpoint:

                result.checkpointFound

        };

    }

}