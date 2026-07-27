// src/core/runtime/memory/MemoryDashboardAdapter.ts


import {

    memoryRuntimeMonitor

}

from "./MemoryRuntimeMonitor";



import type {

    MemoryDashboardState

}

from "./MemoryDashboardState";





export class MemoryDashboardAdapter {



    getState():

    MemoryDashboardState {



        const runtime =

            memoryRuntimeMonitor
            .status();





        return {


            healthScore:

                runtime.memory.active

                ?

                100

                :

                0,





            learningStatus:

                "ready",





            evolutionStatus:

                "monitoring",





            activityCount:

                runtime.telemetry.total,





            lastUpdate:

                Date.now()



        };


    }



}





export const memoryDashboardAdapter =

    new MemoryDashboardAdapter();