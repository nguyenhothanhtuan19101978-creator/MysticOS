// src/core/services/RuntimeService.ts


import type { IService } from "../kernel/types";
import type { Kernel } from "../kernel/Kernel";


import {
    SpatialRuntime
}
from "../runtime";


import {
    runtimeScheduler
}
from "../runtime";





export class RuntimeService
implements IService {



    id = "runtime";



    private spatialRuntime: SpatialRuntime;



    private kernel: Kernel;



    private initialized =
        false;



    private started =
        false;





    constructor(
        kernel: Kernel
    ){


        this.kernel =
            kernel;



        this.spatialRuntime =

            new SpatialRuntime(
                this.kernel
            );


    }








    async initialize(): Promise<void>{



        if(this.initialized){


            console.log(

                "⚠ RuntimeService already initialized"

            );


            return;

        }



        console.log(

            "⚙ RuntimeService initializing..."

        );



        await this.spatialRuntime.initialize();



        this.initialized =
            true;



        console.log(

            "✅ RuntimeService initialized"

        );


    }








    async start(): Promise<void>{



        if(this.started){


            console.log(

                "⚠ RuntimeService already started"

            );


            return;

        }



        console.log(

            "⚙ RuntimeService starting..."

        );



        runtimeScheduler.start();



        this.started =
            true;



        console.log(

            "⏱ Entity Runtime Loop ACTIVE"

        );


    }








    async stop(): Promise<void>{



        if(!this.started){

            return;

        }



        runtimeScheduler.stop();



        this.started =
            false;



        console.log(

            "⏹ RuntimeService stopped"

        );


    }








    async dispose(): Promise<void>{



        this.initialized =
            false;



        console.log(

            "🧹 RuntimeService disposed"

        );


    }








    getRuntime(){


        return this.spatialRuntime;


    }


}