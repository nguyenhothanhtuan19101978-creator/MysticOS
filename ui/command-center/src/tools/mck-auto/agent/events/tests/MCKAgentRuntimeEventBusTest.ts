import {

    MCKAgentRuntimeEventBus

} from "../MCKAgentRuntimeEventBus";



export class MCKAgentRuntimeEventBusTest {



    run(){


        const bus =

            new MCKAgentRuntimeEventBus();




        bus.emit({

            eventId:

                "EVENT-001",


            type:

                "TASK_STARTED",


            sessionId:

                "SESSION-018",


            mckId:

                "MCK-AUTO-018.5",


            message:

                "Runtime task started",


            timestamp:

                Date.now()

        });




        const latest =

            bus.latest();




        return {


            success:

                latest?.type ===

                "TASK_STARTED",


            event:

                latest?.eventId

        };


    }

}