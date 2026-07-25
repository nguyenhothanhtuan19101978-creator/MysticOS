// src/core/runtime/RuntimeService.ts


import {
    kernel
} from "../kernel";


import type {
    IService
} from "../kernel/types";


import {
    RuntimeRegistry
} from "./RuntimeRegistry";


import {
    RuntimeSelfHealingEngine
} from "./RuntimeSelfHealingEngine";


import type {
    RuntimeHealthReport
} from "./RuntimeHealthMonitor";


import type {
    RuntimeHealingReport
} from "./RuntimeSelfHealingEngine";







type RuntimeLifecycleState =
    | "CREATED"
    | "INITIALIZED"
    | "RUNNING"
    | "STOPPING"
    | "STOPPED"
    | "DISPOSED"
    | "ERROR";







export class RuntimeService
implements IService {



    public readonly id =
        "runtime";



    private active =
        false;



    private initialized =
        false;



    private shuttingDown =
        false;



    private lifecycleState:
        RuntimeLifecycleState =
        "CREATED";



    private readonly registry:
        RuntimeRegistry;



    private readonly selfHealingEngine:
        RuntimeSelfHealingEngine;







    constructor(
        registry?: RuntimeRegistry
    ){


        this.registry =
            registry
            ??
            new RuntimeRegistry();



        this.selfHealingEngine =
            new RuntimeSelfHealingEngine(
                this.registry
            );

    }







    async initialize():
    Promise<void>{


        if(this.initialized){

            return;

        }



        try {


            console.log(
                "⚙ Runtime Service Initializing..."
            );



            await this.registry
                .initializeAll();



            this.initialized = true;



            this.lifecycleState =
                "INITIALIZED";


        }
        catch(error){


            this.lifecycleState =
                "ERROR";


            throw error;

        }


    }







    async start():
    Promise<void>{


        if(this.active){

            return;

        }



        if(!this.initialized){

            await this.initialize();

        }




        try {


            console.log(
                "🚀 Runtime Service Starting..."
            );



            await this.registry
                .startAll();



            this.active = true;



            this.lifecycleState =
                "RUNNING";



            console.log(
                "🧠 Runtime Service Online"
            );


        }
        catch(error){


            this.lifecycleState =
                "ERROR";


            throw error;

        }


    }







    async stop():
    Promise<void>{


        if(!this.active){

            return;

        }



        if(this.shuttingDown){

            return;

        }



        try {


            this.shuttingDown = true;



            this.lifecycleState =
                "STOPPING";



            console.log(
                "⛔ Runtime Service Stopping..."
            );



            await this.registry
                .stopAll();



            this.active = false;



            this.lifecycleState =
                "STOPPED";


        }
        catch(error){


            this.lifecycleState =
                "ERROR";


            throw error;

        }
        finally{


            this.shuttingDown = false;


        }


    }







    async dispose():
    Promise<void>{


        await this.registry
            .disposeAll();



        this.active = false;


        this.initialized = false;



        this.lifecycleState =
            "DISPOSED";


    }







    /**
     * Runtime Health Reports
     */
    health():
    RuntimeHealthReport[]{


        return this.registry
            .healthReports();

    }







    /**
     * Health Statistics
     */
    healthStats(){


        return this.registry
            .healthStats();

    }







    /**
     * Manual Self Healing
     */
    async heal():
    Promise<RuntimeHealingReport[]>{



        const reports =
            this.health();



        return this.selfHealingEngine
            .heal(
                reports
            );

    }







    /**
     * Automatic Healing Check
     *
     * Foundation for heartbeat system
     */
    async autoHeal():
    Promise<RuntimeHealingReport[]>{


        if(!this.active){


            return [];

        }



        return this.heal();

    }







    /**
     * Healing Status
     */
    healingStatus(){


        return this.selfHealingEngine
            .stats();

    }







    /**
     * Healing History
     */
    healingHistory(){


        return this.selfHealingEngine
            .getHistory();

    }







    /**
     * Diagnostics
     */
    diagnostics(){


        return {


            lifecycle:
                this.lifecycleState,


            active:
                this.active,


            initialized:
                this.initialized,


            shuttingDown:
                this.shuttingDown,



            health:
                this.healthStats(),



            healing:
                this.healingStatus(),



            kernel:
                kernel.isOnline()
                ?
                "ONLINE"
                :
                "OFFLINE"


        };

    }







    getState(){


        return {


            active:
                this.active,


            initialized:
                this.initialized,


            lifecycle:
                this.lifecycleState


        };

    }







    isActive(){

        return this.active;

    }







    status(){


        return {


            runtime:
                this.active
                ?
                "ONLINE"
                :
                "OFFLINE",



            lifecycle:
                this.lifecycleState,



            kernel:
                kernel.isOnline()
                ?
                "ONLINE"
                :
                "OFFLINE",



            health:
                this.healthStats(),



            healing:
                this.healingStatus()


        };


    }


}







export const runtimeService =
    new RuntimeService();