// src/core/observability/KernelMetrics.ts


import {
    Kernel
} from "../kernel";



export interface KernelSnapshot {


    online:boolean;


    uptime:number;


    health:any;


    lifecycle:any;


    services:string[];


    timestamp:number;


}





export class KernelMetrics {



    private kernel:Kernel;



    constructor(
        kernel:Kernel
    ){

        this.kernel = kernel;

    }





    getSnapshot():KernelSnapshot {



        const state =

            this.kernel.getState();




        return {


            online:

                state.online,



            uptime:

                state.uptime,



            health:

                state.health,



            lifecycle:

                state.lifecycle,



            services:

                state.services,



            timestamp:

                Date.now()


        };


    }



}