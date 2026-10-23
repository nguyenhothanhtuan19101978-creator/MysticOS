import {

    MCKAgentCheckpointMemoryStore

} from "../MCKAgentCheckpointMemoryStore";



export class MCKAgentCheckpointMemoryTest {



    run(){


        const memory =

            new MCKAgentCheckpointMemoryStore();



        memory.save({

            checkpointId:

                "CHECKPOINT-019.3",


            sessionId:

                "SESSION-019",


            mckId:

                "MCK-AUTO-019.3",


            currentStep:

                "CHECKPOINT_MEMORY",


            runtimeState:

                "RUNNING",


            createdAt:

                Date.now()

        });




        const checkpoint =

            memory.latest({

                sessionId:

                    "SESSION-019",


                mckId:

                    "MCK-AUTO-019.3"

            });




        return {


            success:

                checkpoint?.checkpointId ===

                "CHECKPOINT-019.3",


            state:

                checkpoint?.runtimeState

        };

    }

}