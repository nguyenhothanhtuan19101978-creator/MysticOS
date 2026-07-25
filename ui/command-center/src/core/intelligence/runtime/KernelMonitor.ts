import {
    kernel
} from "../../kernel";



export interface KernelHealth {


    online:boolean;


    uptime:number;


    services:number;


    serviceList:string[];


    healthScore:number;


}



export class KernelMonitor {



    inspect():
    KernelHealth {


        const state =
            kernel.getState();




        const services =
            state.services;




        return {


            online:
                state.online,



            uptime:
                state.uptime,



            services:
                services.length,



            serviceList:
                services,



            healthScore:
                this.calculateHealth(
                    state.online,
                    services.length
                )

        };


    }





    private calculateHealth(
        online:boolean,
        services:number
    ):number {



        if(!online){

            return 0;

        }



        if(services === 0){

            return 50;

        }



        return 100;


    }



}