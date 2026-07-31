import type {
    KernelStatusProvider
} from "./providers/KernelStatusProvider";


import type {
    MemoryStatusProvider
} from "./providers/MemoryStatusProvider";


import {
    RuntimeRegistry
} from "./RuntimeRegistry";


import {
    RuntimeLifecycleManager
} from "./RuntimeLifecycleManager";


import {
    RuntimeHealingManager
} from "./RuntimeHealingManager";



export class RuntimeDiagnosticsManager {


    private readonly registry:
        RuntimeRegistry;


    private readonly lifecycleManager:
        RuntimeLifecycleManager;


    private readonly healingManager:
        RuntimeHealingManager;


    private readonly kernelStatusProvider:
        KernelStatusProvider;


    private readonly memoryStatusProvider:
        MemoryStatusProvider;



    constructor(
        registry: RuntimeRegistry,
        lifecycleManager: RuntimeLifecycleManager,
        healingManager: RuntimeHealingManager,
        kernelStatusProvider: KernelStatusProvider,
        memoryStatusProvider: MemoryStatusProvider
    ){


        this.registry =
            registry;


        this.lifecycleManager =
            lifecycleManager;


        this.healingManager =
            healingManager;


        this.kernelStatusProvider =
            kernelStatusProvider;


        this.memoryStatusProvider =
            memoryStatusProvider;


    }




    health(){


        return this.registry
            .healthReports();


    }





    healthStats(){


        return this.registry
            .healthStats();


    }





    diagnostics(){


        const state =
            this.lifecycleManager
            .getState();



        return {


            lifecycle:
                state.lifecycle,


            active:
                state.active,


            initialized:
                state.initialized,


            shuttingDown:
                state.shuttingDown,


            memory:
                this.memoryStatusProvider
                .status(),


            health:
                this.healthStats(),


            healing:
                this.healingManager
                .healingStatus(),


            kernel:

                this.kernelStatusProvider
                .isOnline()

                ?

                "ONLINE"

                :

                "OFFLINE"



        };


    }





    getState(){


        const state =
            this.lifecycleManager
            .getState();



        return {


            active:
                state.active,


            initialized:
                state.initialized,


            lifecycle:
                state.lifecycle



        };


    }





    status(){


        const state =
            this.lifecycleManager
            .getState();



        return {


            runtime:

                state.active

                ?

                "ONLINE"

                :

                "OFFLINE",



            lifecycle:
                state.lifecycle,



            kernel:

                this.kernelStatusProvider
                .isOnline()

                ?

                "ONLINE"

                :

                "OFFLINE",



            memory:
                this.memoryStatusProvider
                .status(),



            health:
                this.healthStats(),



            healing:
                this.healingManager
                .healingStatus()



        };


    }


}
