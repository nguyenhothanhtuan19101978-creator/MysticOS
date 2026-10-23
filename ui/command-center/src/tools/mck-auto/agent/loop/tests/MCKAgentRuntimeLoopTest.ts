import {

    MCKAgentRuntimeLoopController

} from "../MCKAgentRuntimeLoopController";



export class MCKAgentRuntimeLoopTest {


    run(){


        const loop =

            new MCKAgentRuntimeLoopController();



        const result =

            loop.cycle({

                sessionId:
                    "SESSION-018",


                currentTaskId:
                    "TASK-001",


                mckId:
                    "MCK-AUTO-018.3",


                status:
                    "IDLE",


                timestamp:
                    Date.now()

            });



        return {


            success:
                result.executed,


            action:
                result.nextAction

        };

    }

}