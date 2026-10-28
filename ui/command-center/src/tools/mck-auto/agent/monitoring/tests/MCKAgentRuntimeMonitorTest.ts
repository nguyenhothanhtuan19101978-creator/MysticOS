import {

    MCKAgentRuntimeMonitor

} from "../MCKAgentRuntimeMonitor";



export class MCKAgentRuntimeMonitorTest {


    run(){


        const monitor =

            new MCKAgentRuntimeMonitor();



        const result =

            monitor.observe(

                "SESSION-018",

                "MCK-AUTO-018.4",

                "RUNNING"

            );



        return {


            success:

                result.healthStatus ===

                "HEALTHY",


            status:

                result.healthStatus

        };

    }

}