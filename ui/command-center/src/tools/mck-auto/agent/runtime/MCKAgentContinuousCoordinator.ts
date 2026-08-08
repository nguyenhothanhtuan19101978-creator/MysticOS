import type {

    MCKAgentLoopContext,

    MCKAgentLoopResult

} from "../loop/MCKAgentRuntimeLoopContract";


import {

    MCKAgentRuntimeLoopController

} from "../loop/MCKAgentRuntimeLoopController";


import {

    MCKAgentRuntimeMonitor

} from "../monitoring/MCKAgentRuntimeMonitor";


import {

    MCKAgentRuntimeEventBus

} from "../events/MCKAgentRuntimeEventBus";



export class MCKAgentContinuousCoordinator {



    private readonly loop:

        MCKAgentRuntimeLoopController;



    private readonly monitor:

        MCKAgentRuntimeMonitor;



    private readonly events:

        MCKAgentRuntimeEventBus;




    constructor(){


        this.loop =

            new MCKAgentRuntimeLoopController();



        this.monitor =

            new MCKAgentRuntimeMonitor();



        this.events =

            new MCKAgentRuntimeEventBus();

    }




    executeCycle(

        context:

            MCKAgentLoopContext

    ):

        MCKAgentLoopResult {



        const result =

            this.loop.cycle(

                context

            );




        const observation =

            this.monitor.observe(

                context.sessionId,

                context.mckId,

                result.status

            );




        this.events.emit({

            eventId:

                `EVENT-${Date.now()}`,


            type:

                result.executed

                    ? "TASK_COMPLETED"

                    : "RUNTIME_WARNING",


            sessionId:

                context.sessionId,


            mckId:

                context.mckId,


            message:

                observation.message,


            timestamp:

                Date.now()

        });




        return result;

    }

}