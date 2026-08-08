import {

    MCKAgentSchedulerEngine

} from "../MCKAgentSchedulerEngine";



export class MCKAgentSchedulerEngineTest {



    run(){


        const scheduler =

            new MCKAgentSchedulerEngine();



        const result =

            scheduler.start({

                sessionId:

                    "SESSION-019",


                interval:

                    1000,


                mckId:

                    "MCK-AUTO-019.2",


                timestamp:

                    Date.now()

            });



        return {


            success:

                result.state ===

                "RUNNING",


            cycles:

                result.cycleCount

        };

    }

}