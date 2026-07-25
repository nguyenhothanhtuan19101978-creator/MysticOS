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



import type {
    RuntimeHealthReport
} from "./RuntimeHealthMonitor";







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







    constructor(
        registry?: RuntimeRegistry
    ){


        this.registry =
            registry
            ??
            new RuntimeRegistry();

    }







    /**
     * Initialize runtime
     */
    async initialize(): Promise<void>{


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







    /**
     * Start runtime
     */
    async start(): Promise<void>{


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







    /**
     * Stop runtime
     */
    async stop(): Promise<void>{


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







    /**
     * Dispose runtime
     */
    async dispose(): Promise<void>{


        if(
            this.lifecycleState ===
            "DISPOSED"
        ){

            return;

        }



        try {


            console.log(
                "🧹 Runtime Service Disposing..."
            );



            await this.registry
                .disposeAll();



            this.active = false;


            this.initialized = false;



            this.lifecycleState =
                "DISPOSED";


        }
        catch(error){


            this.lifecycleState =
                "ERROR";


            throw error;

        }


    }







    /**
     * Runtime Health Reports
     *
     * MCK-002.1.8.3
     */
    health():
    RuntimeHealthReport[]{


        return this.registry
            .healthReports();

    }







    /**
     * Runtime Health Statistics
     */
    healthStats(){


        return this.registry
            .healthStats();

    }







    /**
     * Runtime Diagnostics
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



            kernel:
                kernel.isOnline()
                ?
                "ONLINE"
                :
                "OFFLINE"


        };

    }







    /**
     * State
     */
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
                this.healthStats()


        };


    }


}







export const runtimeService =
    new RuntimeService();