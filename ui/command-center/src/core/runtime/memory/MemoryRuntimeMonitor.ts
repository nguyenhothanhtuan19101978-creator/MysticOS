// src/core/runtime/memory/MemoryRuntimeMonitor.ts


import {

    memorySupervisorBridge

} from "../MemorySupervisorBridge";



import {

    memoryTelemetry

} from "./MemoryTelemetry";








export class MemoryRuntimeMonitor {





    inspect(){



        const status =

            memorySupervisorBridge
            .status();





        memoryTelemetry.record(

            "HEALTH",

            status.active
            ? 100
            : 0,

            "Memory supervisor health check"

        );





        return {


            status,


            telemetry:

                memoryTelemetry
                .stats()



        };


    }







    learningCycle(){



        const result =

            memorySupervisorBridge
            .evolve();





        memoryTelemetry.record(

            "LEARNING",

            result.success
            ? 100
            : 0,

            "Learning cycle executed"

        );





        return result;


    }







    status(){


        return {


            memory:

                memorySupervisorBridge
                .status(),



            telemetry:

                memoryTelemetry
                .stats()


        };


    }



}







export const memoryRuntimeMonitor =

    new MemoryRuntimeMonitor();