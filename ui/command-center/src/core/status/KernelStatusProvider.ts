// src/core/status/KernelStatusProvider.ts


import {
    Kernel
} from "../kernel";





export interface KernelStatus {



    online:boolean;



    health:string;



    lifecycle:string;



    uptime:number;



    services:string[];



    timestamp:number;


}







export class KernelStatusProvider {



    private kernel:
        Kernel;





    constructor(
        kernel:Kernel
    ){


        this.kernel =
            kernel;


    }







    getStatus():

    KernelStatus {



        const state =
            this.kernel.getState();





        return {



            online:
                state.online,



            health:
                state.health
                ??
                "UNKNOWN",



            lifecycle:
                state.lifecycle
                ??
                "UNKNOWN",



            uptime:
                state.uptime,



            services:
                state.services,



            timestamp:
                Date.now()



        };


    }



}