
/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceKernelBridge
 *
 * Bridges MIF Intelligence Runtime
 * into MysticOS Kernel lifecycle.
 *
 * MCK-026
 */


import type {
    IService
} from "../../kernel/types";


import {
    IntelligenceBootstrap
} from "../bootstrap/IntelligenceBootstrap";


import {
    IntelligenceRuntime
} from "../runtime/IntelligenceRuntime";


import type {
    IntelligenceServiceRegistry
} from "../service/IntelligenceServiceRegistry";








export class IntelligenceKernelBridge
implements IService {




    public readonly id =
        "intelligence";






    private registry:
        IntelligenceServiceRegistry
        | null = null;




    private runtime:
        IntelligenceRuntime
        | null = null;









    async initialize():

    Promise<void> {



        this.registry =
            IntelligenceBootstrap.initialize();




        this.runtime =
            new IntelligenceRuntime(

                this.registry

            );


    }









    async start():

    Promise<void> {



        console.log(
            "🧠 Intelligence Runtime ONLINE"
        );


    }









    async stop():

    Promise<void> {



        console.log(
            "🧠 Intelligence Runtime STOPPING"
        );


    }









    async dispose():

    Promise<void> {



        this.runtime =
            null;



        this.registry =
            null;


    }









    getRuntime():

    IntelligenceRuntime | null {



        return this.runtime;


    }





}
