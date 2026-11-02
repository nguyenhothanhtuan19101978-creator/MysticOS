// src/core/services/RuntimeService.ts


import type { IService } from "../kernel/types";
import type { Kernel } from "../kernel/Kernel";

import {
    SpatialRuntime
} from "../runtime";


import {
    runtimeScheduler
}
from "../runtime";



export class RuntimeService implements IService {


    id = "runtime";


    private spatialRuntime: SpatialRuntime;


    private kernel: Kernel;



    constructor(
        kernel: Kernel
    ){

        this.kernel = kernel;


        this.spatialRuntime =

            new SpatialRuntime(
                this.kernel
            );

    }





    async initialize(): Promise<void>{

        await this.spatialRuntime.initialize();

    }





    async start(): Promise<void>{


        console.log(
            "⚙ RuntimeService starting..."
        );


        runtimeScheduler.start();


        console.log(
            "⏱ Entity Runtime Loop ACTIVE"
        );


    }





    async stop(): Promise<void>{


        runtimeScheduler.stop();


        console.log(
            "⏹ RuntimeService stopped"
        );


    }





    async dispose(): Promise<void>{


    }





    getRuntime() {
        return this.spatialRuntime;
    }

    getKernelState() {
        return this.kernel.getState();
    }


}