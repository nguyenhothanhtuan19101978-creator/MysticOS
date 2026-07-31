import {
    RuntimeRegistry
} from "./RuntimeRegistry";


import {
    memorySupervisorBridge
} from "./MemorySupervisorBridge";


type RuntimeLifecycleState =

    | "CREATED"
    | "INITIALIZED"
    | "RUNNING"
    | "STOPPING"
    | "STOPPED"
    | "DISPOSED"
    | "ERROR";



export class RuntimeLifecycleManager {


    private active = false;


    private initialized = false;


    private shuttingDown = false;


    private lifecycleState:
        RuntimeLifecycleState = "CREATED";



    private readonly registry: RuntimeRegistry;


    constructor(
        registry: RuntimeRegistry
    ){

        this.registry = registry;

    }



    async initialize():
    Promise<void>{


        if(this.initialized){

            return;

        }


        try {


            console.log(
                "? Runtime Service Initializing..."
            );


            await this.registry
                .initializeAll();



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
                "?? Runtime Service Starting..."
            );


            await this.registry
                .startAll();



            this.active = true;


            this.lifecycleState =
                "RUNNING";



            console.log(
                "?? Runtime Service Online"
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
                "? Runtime Service Stopping..."
            );



            await this.registry
                .stopAll();



            memorySupervisorBridge
                .stop();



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



        memorySupervisorBridge
            .stop();



        this.active = false;


        this.initialized = false;


        this.lifecycleState =
            "DISPOSED";


    }




    getState(){


        return {

            active:
                this.active,


            initialized:
                this.initialized,


            shuttingDown:
                this.shuttingDown,


            lifecycle:
                this.lifecycleState

        };


    }



}



