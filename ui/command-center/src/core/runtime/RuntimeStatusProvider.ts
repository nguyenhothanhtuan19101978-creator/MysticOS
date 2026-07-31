// src/core/runtime/RuntimeStatusProvider.ts


import {

    runtime

}
from "./runtime";



import type {

    RuntimeStatus

}
from "./RuntimeStatus";



export interface RuntimeSystemStatus {


    system:string;


    runtime:string;


    kernel:string;


    worlds:number;


    agents:number;


    memory:string;


    health:string;


    version:string;


    uptime:number;

}



export class RuntimeStatusProvider {


    getStatus():

    RuntimeSystemStatus {


        const status:

        RuntimeStatus =

            runtime.getStatus();



        return {


            system:
            "MysticOS",


            runtime:
            "ONLINE",


            kernel:
            status.kernel,


            worlds:
            0,


            agents:
            0,


            memory:
            status.memory,


            health:
            "GOOD",


            version:
            status.version,


            uptime:
            status.uptime


        };


    }


}



export const runtimeStatusProvider =

    new RuntimeStatusProvider();
