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


import {
    memorySupervisorBridge
} from "./MemorySupervisorBridge";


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



            /*
             * MCK-019.C.6
             *
             * Activate Memory Intelligence
             */

            memorySupervisorBridge
                .start();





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



            this.shuttingDown =
                true;



            this.lifecycleState =
                "STOPPING";





            console.log(
                "⛔ Runtime Service Stopping..."
            );





            await this.registry
                .stopAll();





            /*
             * Shutdown Memory Intelligence
             */

            memorySupervisorBridge
                .stop();





            this.active =
                false;



            this.lifecycleState =
                "STOPPED";


        }

        catch(error){



            this.lifecycleState =
                "ERROR";



            throw error;


        }

        finally{


            this.shuttingDown =
                false;


        }


    }











    async dispose():
    Promise<void>{



        await this.registry
            .disposeAll();




        memorySupervisorBridge
            .stop();




        this.active =
            false;



        this.initialized =
            false;



        this.lifecycleState =
            "DISPOSED";


    }











    health():
    RuntimeHealthReport[]{


        return this.registry
            .healthReports();


    }











    healthStats(){


        return this.registry
            .healthStats();


    }











    async heal():
    Promise<RuntimeHealingReport[]>{



        const reports =
            this.health();



        return this.selfHealingEngine
            .heal(
                reports
            );


    }











    async autoHeal():
    Promise<RuntimeHealingReport[]>{



        if(!this.active){


            return [];


        }



        return this.heal();


    }











    healingStatus(){



        return this.selfHealingEngine
            .stats();


    }











    healingHistory(){



        return this.selfHealingEngine
            .getHistory();


    }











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



            memory:
                memorySupervisorBridge
                .status(),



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





            memory:
                memorySupervisorBridge
                .status(),





            health:
                this.healthStats(),





            healing:
                this.healingStatus()



        };



    }



}










export const runtimeService =
    new RuntimeService();