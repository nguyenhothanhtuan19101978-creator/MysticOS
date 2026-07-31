// src/core/runtime/KernelRuntimeAdapter.ts


import {
    Kernel
} from "../kernel";



import {
    ServiceRegistry
} from "./ServiceRegistry";



export class KernelRuntimeAdapter {


    public readonly kernel: Kernel;


    public readonly services: ServiceRegistry;



    constructor(
        kernel: Kernel
    ){


        this.kernel =
            kernel;



        this.services =
            new ServiceRegistry();


    }




    async boot():

    Promise<void>{


        console.log(
            "ðŸ”— Runtime Adapter Boot"
        );



        await this.kernel.boot();



    }





    async shutdown():

    Promise<void>{


        await this.kernel.shutdown();


    }



}
