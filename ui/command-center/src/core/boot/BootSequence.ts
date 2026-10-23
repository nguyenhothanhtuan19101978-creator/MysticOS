// src/core/boot/BootSequence.ts


import {
    KernelRuntimeAdapter
} from "../runtime";



import {
    CoreServiceLoader
} from "./CoreServiceLoader";

import {
    governanceBootAdapter
} from "./GovernanceBootAdapter";

import {
    StartupDiagnostics
} from "./StartupDiagnostics";



import {
    BootEvents
} from "./BootEvents";






export class BootSequence {



    private kernel:
        KernelRuntimeAdapter;



    private serviceLoader:
        CoreServiceLoader;



    private diagnostics:
        StartupDiagnostics;








    constructor(
        kernel: KernelRuntimeAdapter
    ){


        this.kernel =
            kernel;



        this.serviceLoader =
            new CoreServiceLoader(
                kernel.services
            );



        this.diagnostics =
            new StartupDiagnostics(
                kernel
            );


    }









    async execute():

    Promise<void>{



        console.log(
            "🚀 MysticOS Boot Sequence Starting..."
        );



        try {



            await this.serviceLoader.load();


await governanceBootAdapter.initialize();


await this.kernel.boot();




            const report =
                this.diagnostics.run();





            console.log(
                "📊 Startup Diagnostics:",
                report
            );





            await this.kernel.kernel.eventBus.emit(

                BootEvents.SYSTEM_READY,

                report

            );





            console.log(
                "🌌 MysticOS ONLINE"
            );



        }


        catch(error){



            console.error(
                "❌ MysticOS Boot Failed",
                error
            );





            await this.kernel.kernel.eventBus.emit(

                BootEvents.BOOT_FAILED,

                error

            );


        }



    }



}