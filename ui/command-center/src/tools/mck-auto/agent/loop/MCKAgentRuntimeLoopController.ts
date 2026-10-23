import type {

    MCKAgentLoopContext,

    MCKAgentLoopResult

} from "./MCKAgentRuntimeLoopContract";


import {

    MCKAgentTaskQueueEngine

} from "../queue/MCKAgentTaskQueueEngine";



export class MCKAgentRuntimeLoopController {



    private readonly queue:

        MCKAgentTaskQueueEngine;



    constructor(){


        this.queue =

            new MCKAgentTaskQueueEngine();

    }





    cycle(

        context:

            MCKAgentLoopContext

    ):

        MCKAgentLoopResult {



        /*
         * Runtime Context Validation
         *
         * Agent execution requires:
         * - active session
         * - active MCK identity
         */

        if(

            !context.sessionId

            ||

            !context.mckId

        ){

            return {


                executed:

                    false,


                nextAction:

                    "INVALID_CONTEXT",


                status:

                    "FAILED",


                timestamp:

                    Date.now()

            };

        }





        const task =

            this.queue.next();





        if(!task){


            return {


                executed:

                    false,


                nextAction:

                    "WAIT_FOR_TASK",


                status:

                    "WAITING",


                timestamp:

                    Date.now()

            };

        }





        this.queue.complete(

            task.taskId

        );





        return {


            executed:

                true,


            nextAction:

                task.step,


            status:

                "RUNNING",


            timestamp:

                Date.now()

        };

    }

}