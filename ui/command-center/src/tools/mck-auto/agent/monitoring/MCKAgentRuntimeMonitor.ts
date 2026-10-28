import type {

    MCKRuntimeObservation

} from "./MCKAgentRuntimeMonitorContract";



export class MCKAgentRuntimeMonitor {



    observe(

        sessionId:
            string,

        mckId:
            string,

        executionState:
            string

    ):
        MCKRuntimeObservation {



        let health:

            MCKRuntimeObservation["healthStatus"];



        let message:
            string;



        if(
            executionState ===
            "FAILED"
        ){

            health =
                "CRITICAL";


            message =
                "Runtime execution failure detected";

        }

        else if(

            executionState ===
            "WAITING"

        ){

            health =
                "WARNING";


            message =
                "Runtime waiting for next task";

        }

        else {


            health =
                "HEALTHY";


            message =
                "Runtime operating normally";

        }



        return {


            sessionId,


            mckId,


            executionState,


            healthStatus:

                health,


            message,


            timestamp:

                Date.now()

        };

    }

}