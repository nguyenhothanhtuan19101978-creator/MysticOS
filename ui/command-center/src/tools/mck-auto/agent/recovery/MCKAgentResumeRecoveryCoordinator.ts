import type {

    MCKAgentRecoveryRequest,

    MCKAgentRecoveryResult

} from "./MCKAgentResumeRecoveryContract";


import {

    MCKAgentCheckpointMemoryStore

} from "../memory/MCKAgentCheckpointMemoryStore";



export class MCKAgentResumeRecoveryCoordinator {



    private readonly memory:

        MCKAgentCheckpointMemoryStore;




    constructor(

        memory:

            MCKAgentCheckpointMemoryStore

    ){


        this.memory = memory;

    }





    recover(

        request:

            MCKAgentRecoveryRequest

    ):

        MCKAgentRecoveryResult {



        const checkpoint =

            this.memory.latest({

                sessionId:

                    request.sessionId,


                mckId:

                    request.mckId

            });





        if(checkpoint){


            return {


                action:

                    "RESUME",


                checkpointFound:

                    true,


                message:

                    `Resume from ${checkpoint.currentStep}`,


                timestamp:

                    Date.now()

            };

        }





        return {


            action:

                "RESTART",


            checkpointFound:

                false,


            message:

                "No checkpoint found, restart required",


            timestamp:

                Date.now()

        };

    }

}