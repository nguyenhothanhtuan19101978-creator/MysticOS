// src/core/runtime/RuntimeDashboardBridge.ts


import {

    runtimeStatusProvider

}
from "./RuntimeStatusProvider";



export interface DashboardRuntimeState {


    system:string;


    status:string;


    kernel:string;


    worlds:number;


    agents:number;


    health:string;


    version:string;


    uptime:number;


    timestamp:number;

}




export class RuntimeDashboardBridge {



    getState():

    DashboardRuntimeState {


        const runtime =
            runtimeStatusProvider
                .getStatus();



        return {


            system:
            runtime.system,



            status:
            runtime.runtime,



            kernel:
            runtime.kernel,



            worlds:
            runtime.worlds,



            agents:
            runtime.agents,



            health:
            runtime.health,



            version:
            runtime.version,



            uptime:
            runtime.uptime,



            timestamp:
            Date.now()


        };


    }



}



export const runtimeDashboardBridge =

    new RuntimeDashboardBridge();
