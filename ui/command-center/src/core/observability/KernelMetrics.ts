// src/core/observability/KernelMetrics.ts


import {
    Kernel
} from "../kernel";



export interface KernelSnapshot {

    health: ReturnType<Kernel["getState"]>["health"];

    lifecycle: ReturnType<Kernel["getState"]>["lifecycle"];


    online:boolean;


    uptime:number;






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
