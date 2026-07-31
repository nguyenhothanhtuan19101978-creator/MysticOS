import {
    kernel
} from "../kernel";


import {
    RuntimeRegistry
} from "./RuntimeRegistry";


import {
    RuntimeLifecycleManager
} from "./RuntimeLifecycleManager";


import {
    RuntimeHealingManager
} from "./RuntimeHealingManager";


import {
    memorySupervisorBridge
} from "./MemorySupervisorBridge";



export class RuntimeDiagnosticsManager {


    private readonly registry: RuntimeRegistry;

    private readonly lifecycleManager: RuntimeLifecycleManager;

    private readonly healingManager: RuntimeHealingManager;


    constructor(
        registry: RuntimeRegistry,
        lifecycleManager: RuntimeLifecycleManager,
        healingManager: RuntimeHealingManager
    ){

        this.registry = registry;

        this.lifecycleManager = lifecycleManager;

        this.healingManager = healingManager;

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
                memorySupervisorBridge
                .status(),



            health:
                this.healthStats(),



            healing:
                this.healingManager
                .healingStatus(),



            kernel:

                kernel.isOnline()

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

                kernel.isOnline()

                ?

                "ONLINE"

                :

                "OFFLINE",



            memory:
                memorySupervisorBridge
                .status(),



            health:
                this.healthStats(),



            healing:
                this.healingManager
                .healingStatus()



        };


    }



}


