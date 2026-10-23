import type {

    MCKAgentScheduleRequest,

    MCKAgentScheduleState

} from "./MCKAgentSchedulerContract";



export class MCKAgentSchedulerEngine {



    private cycleCount = 0;



    private state:

        "STOPPED"

        |

        "READY"

        |

        "RUNNING" =

        "STOPPED";





    start(

        request:

            MCKAgentScheduleRequest

    ):

        MCKAgentScheduleState {



        this.state =

            "RUNNING";



        this.cycleCount++;



        return {


            state:

                this.state,


            nextRunAt:

                Date.now()

                +

                request.interval,


            cycleCount:

                this.cycleCount,


            timestamp:

                Date.now()

        };

    }





    stop(){

        this.state =

            "STOPPED";

    }





    getState(){

        return this.state;

    }

}