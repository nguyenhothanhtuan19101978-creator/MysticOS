// src/core/runtime/RuntimeIntelligence.ts


import {

    runtimeStatusProvider

}

from "./RuntimeStatusProvider";



import {

    runtimeEventStream

}

from "../events";




export interface RuntimeIntelligenceState {


    health:string;


    runtime:string;


    kernel:string;


    events:number;


    worlds:number;


    agents:number;


    uptime:number;


    version:string;


}





export class RuntimeIntelligence {



    getSnapshot():

    RuntimeIntelligenceState {



        const status =

        runtimeStatusProvider.getStatus();




        return {


            health:

            status.health,



            runtime:

            status.runtime,



            kernel:

            status.kernel,



            events:

            runtimeEventStream.count(),



            worlds:

            status.worlds,



            agents:

            status.agents,



            uptime:

            status.uptime,



            version:

            status.version


        };


    }



}



export const runtimeIntelligence =

new RuntimeIntelligence();
