// src/core/observability/RuntimeMetrics.ts


import type {
    RuntimeService
} from "../services";



export interface RuntimeSnapshot {


    active:boolean;


    spatialReady:boolean;


    runtimeLoop:boolean;


    timestamp:number;


}





export class RuntimeMetrics {



    private runtime:RuntimeService;



    constructor(
        runtime:RuntimeService
    ){

        this.runtime = runtime;

    }





    getSnapshot():RuntimeSnapshot {



        let spatialReady = false;



        try {


            const spatial =

                this.runtime.getRuntime();



            spatialReady =

                !!spatial;



        }

        catch(error){


            spatialReady = false;


        }





        return {


            active:

                true,



            spatialReady,



            runtimeLoop:

                true,



            timestamp:

                Date.now()


        };


    }



}