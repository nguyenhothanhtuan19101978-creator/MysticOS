import type {

    MCKAgentOperationRequest,

    MCKAgentOperationResponse

} from "./MCKAgentOperationGatewayContract";



import {

    MCKAgentSchedulerEngine

} from "../scheduler/MCKAgentSchedulerEngine";



import {

    MCKAgentCheckpointMemoryStore

} from "../memory/MCKAgentCheckpointMemoryStore";



import {

    MCKAgentResumeRecoveryCoordinator

} from "../recovery/MCKAgentResumeRecoveryCoordinator";



export class MCKAgentOperationGateway {



    private readonly scheduler:

        MCKAgentSchedulerEngine;



    private readonly memory:

        MCKAgentCheckpointMemoryStore;



    private readonly recovery:

        MCKAgentResumeRecoveryCoordinator;




    constructor(){


        this.scheduler =

            new MCKAgentSchedulerEngine();



        this.memory =

            new MCKAgentCheckpointMemoryStore();



        this.recovery =

            new MCKAgentResumeRecoveryCoordinator(

                this.memory

            );

    }





    execute(

        request:

            MCKAgentOperationRequest

    ):

        MCKAgentOperationResponse {



        if(

            request.mode ===

            "START"

        ){


            const state =

                this.scheduler.start({

                    sessionId:

                        request.sessionId,


                    mckId:

                        request.mckId,


                    interval:

                        1000,


                    timestamp:

                        request.timestamp

                });



            return {


                success:

                    true,


                mode:

                    request.mode,


                state:

                    state.state,


                message:

                    "Agent cycle started",


                timestamp:

                    Date.now()

            };

        }





        if(

            request.mode ===

            "STATUS"

        ){


            return {


                success:

                    true,


                mode:

                    request.mode,


                state:

                    this.scheduler.getState(),


                message:

                    "Agent status returned",


                timestamp:

                    Date.now()

            };

        }





        const recovery =

            this.recovery.recover({

                sessionId:

                    request.sessionId,


                mckId:

                    request.mckId,


                failedState:

                    "UNKNOWN",


                timestamp:

                    Date.now()

            });





        return {


            success:

                recovery.checkpointFound,


            mode:

                request.mode,


            state:

                recovery.action,


            message:

                recovery.message,


            timestamp:

                Date.now()

        };

    }

}